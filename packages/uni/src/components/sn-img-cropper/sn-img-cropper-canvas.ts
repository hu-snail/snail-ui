/**
 * sn-img-cropper-canvas — real rasterization for sn-img-cropper.
 *
 * Draws the source image into an off-screen canvas using the exact transform
 * produced by `sn-img-cropper-core.buildDrawOps()`, then exports the cropped
 * bitmap as a file path AND a base64 payload.
 *
 * ## Why this module exists
 *
 * The original geometry-only cropper never touched a canvas — `confirm`
 * reported numbers and the host did the rasterizing. This is a REAL cropper:
 * the bitmap written here is what `confirm` returns.
 *
 * ## Four canvas hosts, one draw routine
 *
 * Mirrors the resolver proven in `sn-qr-code` (see its header for the full
 * rationale):
 *
 *   - uni-app x App / Web → W3C `UniCanvasElement.getContext('2d')` via
 *     `uni.getElementById`; resizable bitmap, W3C `Image` for the source.
 *   - uni-app x mini-programs → `uni.createCanvasContextAsync({ id,
 *     component })`, cached; source image via `canvas.createImage()`.
 *   - classic uni-app → `uni.createCanvasContext(canvasId, component)` with a
 *     `draw()` flush; `ctx.drawImage(localPath, …)` accepts the getImageInfo
 *     path string.
 *   - plain H5 / docs preview / tests → the `<canvas>` element's own context.
 *
 * If no drawable surface or no source image can be resolved the promise
 * rejects with a structured `CropRasterError` (never a bare throw) so the
 * component can fall back to geometry-only `confirm`.
 *
 * Per AGENTS.md §41 every async request is sequence-guarded by the caller;
 * this module registers no listener and owns no timer.
 */

import { resolveUniHost } from '../../utils/uni-host';
import {
  buildDrawOps,
  type CropDrawOps,
  type CropFrameRpx,
  type CropNatural,
  type CropTransform,
} from './sn-img-cropper-core';

/** Structured rejection of a rasterization (AGENTS.md §28). */
export interface CropRasterError {
  code: 'CAPABILITY_UNSUPPORTED' | 'IMAGE_LOAD_FAILED' | 'DRAW_FAILED' | 'EXPORT_FAILED';
  message: string;
  cause?: unknown;
}

/** What the caller passes in. */
export interface CropRasterOptions {
  /** Source image URL / local path. */
  src: string;
  /** Crop frame size in rpx (from the current ratio). */
  frame: CropFrameRpx;
  /** The user pan / zoom / rotate transform. */
  transform: CropTransform;
  /** Natural source size, from the `<image>` load event (0,0 until known). */
  natural: CropNatural;
  /** Export scale multiplier. */
  exportScale: number;
  /** Canvas id placed on the hidden `<canvas>` node. */
  canvasId: string;
  /** Component scope for MP-scoped canvas lookups. */
  component: unknown;
  /** Template ref of the `<canvas>` (H5 / docs fallback). */
  canvasEl: unknown;
  /** Export file type. */
  fileType: 'png' | 'jpg';
  /** Export quality 0–1 (jpg). */
  quality: number;
  /** Override device pixel ratio (tests pass 1). 0 = detect from the host. */
  dprOverride?: number;
}

/** The cropped bitmap. */
export interface CropRasterResult {
  /** Temporary file path (MP / classic uni) or data URL (W3C). */
  path: string;
  /** Raw base64 (no `data:` prefix). Empty when the host cannot produce it. */
  base64: string;
  /** Bitmap width in device px. */
  width: number;
  /** Bitmap height in device px. */
  height: number;
  /** Actual export format. */
  fileType: 'png' | 'jpg';
}

/** Minimal 2D context shared by all four hosts; every call is guarded. */
interface CanvasCtxLike {
  fillStyle?: unknown;
  globalAlpha?: number;
  clearRect?: (x: number, y: number, w: number, h: number) => void;
  fillRect?: (x: number, y: number, w: number, h: number) => void;
  save?: () => void;
  restore?: () => void;
  translate?: (x: number, y: number) => void;
  rotate?: (rad: number) => void;
  scale?: (x: number, y: number) => void;
  drawImage?: (image: unknown, ...args: number[]) => void;
  /** Legacy uni canvas: flush the command queue. */
  draw?: (reserve?: boolean, callback?: () => void) => void;
}

/** W3C-aligned canvas element (uni-app x `UniCanvasElement` / H5 `<canvas>`). */
interface CanvasElementLike {
  width?: number;
  height?: number;
  offsetWidth?: number;
  offsetHeight?: number;
  getContext?: (id: string) => unknown;
  getBoundingClientRect?: () => { width?: number; height?: number };
  toDataURL?: (type?: string, quality?: number) => string;
  /** uni-app x: create an image drawable bound to this canvas. */
  createImage?: () => ImageLike;
}

/** Image drawable — a W3C `HTMLImageElement` / `UniImage` or a path string. */
interface ImageLike {
  src?: string;
  crossOrigin?: string;
  width?: number;
  height?: number;
  onload?: (() => void) | null;
  onerror?: ((error?: unknown) => void) | null;
}

/** uni-app x async context holder (`uni.createCanvasContextAsync`). */
interface AsyncCanvasHolder {
  getContext?: (type: string) => unknown;
  toDataURL?: (type?: string, quality?: number) => string;
}

/** The uni runtime subset touched here; all lookups are guarded. */
interface UniHost {
  createCanvasContext?: (id: string, component?: unknown) => CanvasCtxLike;
  createCanvasContextAsync?: (options: Record<string, unknown>) => void;
  canvasToTempFilePath?: (options: Record<string, unknown>, component?: unknown) => void;
  getElementById?: (id: string) => unknown;
  getImageInfo?: (options: Record<string, unknown>) => void;
  getFileSystemManager?: () => {
    readFile?: (options: Record<string, unknown>) => void;
  };
  getSystemInfoSync?: () => unknown;
  getDeviceInfo?: () => unknown;
  getWindowInfo?: () => unknown;
}

/** A resolved drawing target plus the ops it was sized for. */
interface Surface {
  ctx: CanvasCtxLike;
  element: CanvasElementLike | null;
  /** W3C bitmap can be resized by script; legacy / MP cannot. */
  resizable: boolean;
  /** Command-queue contexts need a `draw()` flush; W3C must NOT call it. */
  needsFlush: boolean;
  /** W3C async holder, used for its `toDataURL`. */
  holder: AsyncCanvasHolder | null;
}

function getUni(): UniHost | null {
  return resolveUniHost<UniHost>();
}

/**
 * devicePixelRatio from the host, falling back to the browser / 1. Mirrors
 * sn-qr-code so the crop bitmap is retina-crisp on every host.
 */
function devicePixelRatio(override: number | undefined): number {
  if (typeof override === 'number' && Number.isFinite(override) && override > 0) {
    return override;
  }
  try {
    const host = getUni();
    const device = host?.getDeviceInfo?.() as { devicePixelRatio?: number } | undefined;
    const windowInfo = host?.getWindowInfo?.() as { pixelRatio?: number } | undefined;
    const globalDpr = (globalThis as { devicePixelRatio?: number }).devicePixelRatio;
    for (const candidate of [
      device?.devicePixelRatio,
      windowInfo?.pixelRatio,
      globalDpr,
    ]) {
      if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0) {
        return candidate;
      }
    }
  } catch {
    // fall through to 1
  }
  return 1;
}

function isUniAppX(): boolean {
  const host = getUni();
  return (
    typeof host?.getElementById === 'function' ||
    typeof host?.createCanvasContextAsync === 'function'
  );
}

function isMiniProgram(): boolean {
  try {
    const info = getUni()?.getSystemInfoSync?.() as
      | { uniPlatform?: string; platform?: string }
      | undefined;
    const platform = info?.uniPlatform ?? info?.platform ?? '';
    if (platform.startsWith('mp-') || platform === 'devtools') return true;
    if (platform === 'web' || platform === 'h5' || platform === 'app') return false;
  } catch {
    // fall through to the environment probe
  }
  const host = globalThis as Record<string, unknown>;
  if (typeof host.document === 'object' && host.document !== null) return false;
  return ['wx', 'my', 'tt', 'swan', 'qq', 'ks', 'jd'].some(
    (name) => typeof host[name] === 'object' && host[name] !== null,
  );
}

function getCanvasElement(options: CropRasterOptions): CanvasElementLike | null {
  if (isMiniProgram()) return null;
  const host = getUni();
  if (typeof host?.getElementById === 'function') {
    try {
      const found = host.getElementById(options.canvasId);
      if (found !== null && typeof found === 'object') {
        const element = found as CanvasElementLike;
        if (typeof element.getContext === 'function') return element;
      }
    } catch {
      // fall through to the template ref
    }
  }
  const ref = options.canvasEl;
  if (ref !== null && typeof ref === 'object') {
    const element = ref as CanvasElementLike;
    if (typeof element.getContext === 'function') return element;
  }
  return null;
}

/** W3C / H5 surface: resize bitmap to the requested device px and get 2d ctx. */
function w3cSurface(options: CropRasterOptions, ops: CropDrawOps): Surface | null {
  const element = getCanvasElement(options);
  if (element === null) return null;
  const resizable =
    typeof element.width === 'number' && typeof element.height === 'number';
  // uni-app x App/Web exposes a resizable UniCanvasElement. A non-resizable ref
  // on uni-app x is a fake; reject it so the async MP path is used instead.
  if (isUniAppX() && !resizable) return null;
  try {
    if (resizable) {
      element.width = ops.outW;
      element.height = ops.outH;
    }
    const ctx = element.getContext?.('2d');
    if (ctx === null || ctx === undefined || typeof ctx !== 'object') return null;
    return {
      ctx: ctx as CanvasCtxLike,
      element,
      resizable,
      needsFlush: false,
      holder: null,
    };
  } catch {
    return null;
  }
}

/** Classic uni-app legacy surface (`createCanvasContext` + `draw()`). */
function legacySurface(options: CropRasterOptions, ops: CropDrawOps): Surface | null {
  const create = getUni()?.createCanvasContext;
  if (typeof create !== 'function') return null;
  try {
    const ctx = create(options.canvasId, options.component);
    if (ctx !== null && typeof ctx === 'object') {
      const element = getCanvasElement(options);
      if (
        element !== null &&
        typeof element.width === 'number' &&
        typeof element.height === 'number'
      ) {
        element.width = ops.outW;
        element.height = ops.outH;
      }
      return { ctx, element: null, resizable: false, needsFlush: true, holder: null };
    }
  } catch {
    // caller falls back
  }
  return null;
}

/** Resolve the async context used by uni-app x mini-programs. */
function requestAsyncSurface(options: CropRasterOptions, ops: CropDrawOps): Promise<Surface | null> {
  const createAsync = getUni()?.createCanvasContextAsync;
  if (typeof createAsync !== 'function') return Promise.resolve(null);
  return new Promise<Surface | null>((resolve) => {
    try {
      createAsync({
        id: options.canvasId,
        component: options.component,
        success: (value: unknown) => {
          if (value === null || typeof value !== 'object') {
            resolve(null);
            return;
          }
          try {
            const holder = value as AsyncCanvasHolder;
            const ctx = holder.getContext?.('2d');
            if (ctx === null || ctx === undefined || typeof ctx !== 'object') {
              resolve(null);
              return;
            }
            const element = (ctx as CanvasCtxLike & { canvas?: CanvasElementLike }).canvas ?? null;
            if (element !== null && typeof element.width === 'number') {
              element.width = ops.outW;
              element.height = ops.outH;
            }
            resolve({
              ctx: ctx as CanvasCtxLike,
              element,
              resizable: false,
              needsFlush: true,
              holder,
            });
          } catch {
            resolve(null);
          }
        },
        fail: () => resolve(null),
      });
    } catch {
      resolve(null);
    }
  });
}

function resolveSurface(options: CropRasterOptions, ops: CropDrawOps): Promise<Surface | null> {
  if (isUniAppX()) {
    if (isMiniProgram()) return requestAsyncSurface(options, ops);
    return Promise.resolve(w3cSurface(options, ops));
  }
  return Promise.resolve(legacySurface(options, ops) ?? w3cSurface(options, ops));
}

/** Ask the host for the natural size + a drawable local path. */
function getImageInfo(src: string): Promise<{ path: string; width: number; height: number } | null> {
  const info = getUni()?.getImageInfo;
  if (typeof info !== 'function') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      info({
        src,
        success: (result: unknown) => {
          const r = result as { path?: string; width?: number; height?: number } | undefined;
          if (r === undefined || typeof r !== 'object') {
            resolve(null);
            return;
          }
          resolve({
            path: typeof r.path === 'string' ? r.path : src,
            width: typeof r.width === 'number' ? r.width : 0,
            height: typeof r.height === 'number' ? r.height : 0,
          });
        },
        fail: () => resolve(null),
      });
    } catch {
      resolve(null);
    }
  });
}

/** Build an image drawable for W3C surfaces (DOM / uni-app x App+Web). */
function loadW3cImage(src: string, surface: Surface): Promise<ImageLike | null> {
  return new Promise((resolve) => {
    let image: ImageLike | null = null;
    try {
      if (typeof surface.element?.createImage === 'function') {
        image = surface.element.createImage();
      } else {
        const ImageCtor = (globalThis as { Image?: new () => ImageLike }).Image;
        if (typeof ImageCtor === 'function') image = new ImageCtor();
      }
    } catch {
      image = null;
    }
    if (image === null) {
      resolve(null);
      return;
    }
    try {
      // Cross-origin remote images taint the canvas; best-effort anonymous so
      // toDataURL still works when the server allows it.
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = src;
    } catch {
      resolve(null);
    }
  });
}

/** Apply the core draw ops to the resolved context. */
function paint(
  surface: Surface,
  ops: CropDrawOps,
  image: unknown,
  transparent: boolean,
): void {
  const ctx = surface.ctx;
  // A command-queue context stores fillStyle; W3C ignores the extra fields.
  if (!transparent) {
    try {
      if (ctx.fillStyle !== undefined) ctx.fillStyle = 'white';
      ctx.fillRect?.(0, 0, ops.outW, ops.outH);
    } catch {
      // background is cosmetic for jpg; continue
    }
  } else {
    ctx.clearRect?.(0, 0, ops.outW, ops.outH);
  }

  ctx.save?.();
  ctx.translate?.(ops.translateX, ops.translateY);
  ctx.rotate?.(ops.rotateRad);
  ctx.scale?.(ops.drawScale, ops.drawScale);
  ctx.drawImage?.(image, -ops.imgW / 2, -ops.imgH / 2, ops.imgW, ops.imgH);
  ctx.restore?.();

  // Command-queue contexts (legacy uni / some MP 2d) need draw() to land the
  // commands above. A W3C context has no draw() — calling it there is wrong.
  if (surface.needsFlush) ctx.draw?.(false);
}

/** Strip the `data:<mime>;base64,` prefix. */
function dataUrlToBase64(dataUrl: string): string {
  const comma = dataUrl.indexOf(',');
  return comma >= 0 ? dataUrl.slice(comma + 1) : '';
}

/** Read a temp file as base64 through the MP filesystem API (best effort). */
function readFileBase64(filePath: string): Promise<string> {
  const manager = getUni()?.getFileSystemManager?.();
  const readFile = manager?.readFile;
  if (typeof filePath !== 'string' || filePath === '' || typeof readFile !== 'function') {
    return Promise.resolve('');
  }
  return new Promise((resolve) => {
    try {
      readFile({
        filePath,
        encoding: 'base64',
        success: (result: unknown) => {
          const data = (result as { data?: unknown } | undefined)?.data;
          resolve(typeof data === 'string' ? data : '');
        },
        fail: () => resolve(''),
      });
    } catch {
      resolve('');
    }
  });
}

/** Export via W3C toDataURL, returning path + base64. */
function exportW3c(
  surface: Surface,
  options: CropRasterOptions,
): { path: string; base64: string } | null {
  const mime = options.fileType === 'jpg' ? 'image/jpeg' : 'image/png';
  try {
    if (typeof surface.element?.toDataURL === 'function') {
      const url = surface.element.toDataURL(mime, options.quality);
      if (url.startsWith('data:image/')) return { path: url, base64: dataUrlToBase64(url) };
    }
  } catch {
    // fall through
  }
  try {
    if (typeof surface.holder?.toDataURL === 'function') {
      const url = surface.holder.toDataURL(mime, options.quality);
      if (url.startsWith('data:image/')) return { path: url, base64: dataUrlToBase64(url) };
    }
  } catch {
    // fall through
  }
  return null;
}

/** Export via `uni.canvasToTempFilePath` (classic uni / MP). */
function exportTempFile(options: CropRasterOptions): Promise<{ path: string; base64: string }> {
  const toTempFilePath = getUni()?.canvasToTempFilePath;
  if (typeof toTempFilePath !== 'function') return Promise.resolve({ path: '', base64: '' });
  return new Promise((resolve) => {
    try {
      toTempFilePath(
        {
          canvasId: options.canvasId,
          fileType: options.fileType,
          quality: options.quality,
          success: (result: unknown) => {
            const path = (result as { tempFilePath?: unknown } | undefined)?.tempFilePath;
            if (typeof path !== 'string' || path === '') {
              resolve({ path: '', base64: '' });
              return;
            }
            void readFileBase64(path).then((base64) => resolve({ path, base64 }));
          },
          fail: () => resolve({ path: '', base64: '' }),
        },
        options.component,
      );
    } catch {
      resolve({ path: '', base64: '' });
    }
  });
}

/**
 * Rasterize the crop. Resolves with path + base64, or rejects with a structured
 * `CropRasterError`. The component falls back to geometry-only confirm on a
 * rejection so the cropper never throws at the user.
 */
export async function rasterizeCrop(options: CropRasterOptions): Promise<CropRasterResult> {
  const meta = await getImageInfo(options.src);
  const natural: CropNatural = {
    width: meta?.width ?? options.natural.width,
    height: meta?.height ?? options.natural.height,
  };
  const dpr = devicePixelRatio(options.dprOverride);
  const ops = buildDrawOps(
    natural,
    options.frame,
    options.transform,
    options.exportScale,
    dpr,
  );

  const surface = await resolveSurface(options, ops);
  if (surface === null) {
    throw {
      code: 'CAPABILITY_UNSUPPORTED',
      message: 'no drawable canvas surface on this host',
    } satisfies CropRasterError;
  }

  let drawable: unknown = meta?.path ?? options.src;
  if (surface.resizable) {
    const image = await loadW3cImage(meta?.path ?? options.src, surface);
    if (image !== null) drawable = image;
  }

  try {
    paint(surface, ops, drawable, options.fileType !== 'jpg');
  } catch (error) {
    throw {
      code: 'DRAW_FAILED',
      message: 'failed to draw the cropped image',
      cause: error,
    } satisfies CropRasterError;
  }

  const w3c = exportW3c(surface, options);
  let exported: { path: string; base64: string };
  if (w3c !== null) {
    exported = w3c;
  } else {
    exported = await exportTempFile(options);
  }
  if (exported.path === '') {
    throw {
      code: 'EXPORT_FAILED',
      message: 'canvas export produced no image',
    } satisfies CropRasterError;
  }

  return {
    path: exported.path,
    base64: exported.base64,
    width: ops.outW,
    height: ops.outH,
    fileType: options.fileType,
  };
}
