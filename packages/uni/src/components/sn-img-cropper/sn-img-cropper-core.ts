/**
 * sn-img-cropper-core — pure crop geometry for sn-img-cropper (uni / uni-app x).
 *
 * No `uni` API, no DOM, no Vue: every export here is a deterministic function of
 * its inputs so it can be unit-tested on plain vitest (happy-dom) and shared
 * verbatim by the uni and uni-app x builds (the transform copies `.ts` helpers).
 *
 * ## Coordinate systems
 *
 *  - **rpx** — the uni design unit (750rpx design width, 1 design px = 2rpx).
 *    `frame` size and `offsetX/offsetY` live here, matching the existing
 *    wot-ui-aligned public API.
 *  - **frame design px** — rpx / 2. One unit is one output pixel at
 *    `exportScale = 1`; this is the space the crop window and the image share.
 *  - **source px** — pixels of the natural image (`getImageInfo` dimensions).
 *
 * ## Preview / raster parity
 *
 * The preview is an `<image>` filling the frame with `mode="aspectFill"` and a
 * CSS `transform: translate(offset) scale(scale) rotate(rotate)` about its
 * centre. `buildDrawOps()` returns the exact canvas equivalent: the same
 * aspect-fill cover scale, the same translate → rotate → scale order and the
 * same centre origin. What the user sees in the frame is what `rasterizeCrop`
 * writes to the output canvas.
 *
 * ## Rotation
 *
 * `rotate` is in degrees. The public rotate control steps 90° (wd-img-cropper
 * parity) but the maths is angle-agnostic: `computeSourceRect` inverts the
 * rotation for all four frame corners and takes the axis-aligned bounding box.
 */

/** Design px per rpx (750rpx design width — CONTRIBUTING §2.4). */
export const RPX_PER_PX = 2;

/** A resolved `width:height` ratio pair. */
export interface CropRatio {
  width: number;
  height: number;
}

/** Frame size in rpx. */
export interface CropFrameRpx {
  width: number;
  height: number;
}

/** Frame size in design px. */
export interface CropFramePx {
  width: number;
  height: number;
}

/** Natural source image size in px. */
export interface CropNatural {
  width: number;
  height: number;
}

/** The user transform. Offsets are rpx, rotation is degrees clockwise. */
export interface CropTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
  rotate: number;
}

/** An axis-aligned source rectangle, in source-image pixels. */
export interface CropSourceRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Everything the canvas rasterizer needs, in canvas coordinate units. */
export interface CropDrawOps {
  /** Output bitmap width in device px (before no further scaling). */
  outW: number;
  /** Output bitmap height in device px. */
  outH: number;
  /** ctx translate X, in output px (centre + offset). */
  translateX: number;
  /** ctx translate Y, in output px (centre + offset). */
  translateY: number;
  /** ctx rotation in radians. */
  rotateRad: number;
  /** ctx uniform scale applied before drawImage. */
  drawScale: number;
  /** Natural image width passed to drawImage. */
  imgW: number;
  /** Natural image height passed to drawImage. */
  imgH: number;
  /** Destination width at scale 1 (imgW × aspect-fill cover scale). */
  destW: number;
  /** Destination height at scale 1 (imgH × aspect-fill cover scale). */
  destH: number;
}

/** Parse a `"width:height"` string. A malformed / non-positive value → 1:1. */
export function parseRatio(value: string): CropRatio {
  const parts = value.split(':');
  const width = Number(parts[0] ?? Number.NaN);
  const height = Number(parts[1] ?? Number.NaN);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: 1, height: 1 };
  }
  return { width, height };
}

/** Build a `"width:height"` string from a ratio (used by the preset chips). */
export function ratioToString(ratio: CropRatio): string {
  return `${ratio.width}:${ratio.height}`;
}

/**
 * Frame size in rpx: a fixed long side, short side derived from the ratio.
 * `minSide` keeps thin ratios (e.g. 16:9) from collapsing.
 */
export function frameSizeRpx(
  ratio: CropRatio,
  longSide: number,
  minSide: number,
): CropFrameRpx {
  if (ratio.width >= ratio.height) {
    return {
      width: longSide,
      height: Math.max(minSide, Math.round((longSide * ratio.height) / ratio.width)),
    };
  }
  return {
    width: Math.max(minSide, Math.round((longSide * ratio.width) / ratio.height)),
    height: longSide,
  };
}

/** rpx → design px. */
export function rpxToPx(value: number): number {
  return value / RPX_PER_PX;
}

/** Clamp a helper against `max`, falling back to `fallback` when not finite. */
export function clamped(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/**
 * Aspect-fill cover scale: how much the natural image must be scaled so it
 * covers the frame with no empty edge (same as `<image mode="aspectFill">`).
 */
export function coverScale(
  natural: CropNatural,
  frame: CropFramePx,
): number {
  const w = natural.width > 0 ? natural.width : 1;
  const h = natural.height > 0 ? natural.height : 1;
  return Math.max(frame.width / w, frame.height / h);
}

/**
 * Accurate source rectangle covered by the frame, in source-image px.
 *
 * The frame corners are mapped back through the transform:
 * `src = centre + R(-deg) · (corner - centre - offset) / (scale · coverScale)`.
 * Because rotation turns the frame into a rotated rectangle in source space,
 * the four inverse-mapped corners are boxed with min/max.
 */
export function computeSourceRect(
  natural: CropNatural,
  frame: CropFrameRpx,
  transform: CropTransform,
): CropSourceRect {
  const fw = rpxToPx(frame.width);
  const fh = rpxToPx(frame.height);
  const cover = coverScale(natural, { width: fw, height: fh });
  const scale = transform.scale > 0 ? transform.scale : 1;
  const rad = (-transform.rotate * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const cx = natural.width / 2;
  const cy = natural.height / 2;
  const ox = rpxToPx(transform.offsetX);
  const oy = rpxToPx(transform.offsetY);
  const denom = scale * cover;

  // Frame corners in frame design px, relative to frame centre.
  const halfW = fw / 2;
  const halfH = fh / 2;
  const corners: CropFramePx[] = [
    { width: -halfW, height: -halfH },
    { width: halfW, height: -halfH },
    { width: halfW, height: halfH },
    { width: -halfW, height: halfH },
  ];

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const corner of corners) {
    const dx = corner.width - ox;
    const dy = corner.height - oy;
    const sx = cx + (dx * cos - dy * sin) / denom;
    const sy = cy + (dx * sin + dy * cos) / denom;
    minX = Math.min(minX, sx);
    minY = Math.min(minY, sy);
    maxX = Math.max(maxX, sx);
    maxY = Math.max(maxY, sy);
  }

  return {
    x: Math.round(minX),
    y: Math.round(minY),
    width: Math.round(maxX - minX),
    height: Math.round(maxY - minY),
  };
}

/**
 * Legacy geometry fallback used before the image has loaded (no natural size).
 * Kept identical to the original geometry-only component so `confirm` still
 * reports meaningful numbers when rasterization is not possible.
 */
export function legacySourceRect(frame: CropFrameRpx, transform: CropTransform): CropSourceRect {
  const scale = transform.scale > 0 ? transform.scale : 1;
  const roundOrZero = (n: number): number => Math.round(n) || 0;
  return {
    x: roundOrZero(-transform.offsetX / scale / RPX_PER_PX),
    y: roundOrZero(-transform.offsetY / scale / RPX_PER_PX),
    width: Math.round(frame.width / scale / RPX_PER_PX),
    height: Math.round(frame.height / scale / RPX_PER_PX),
  };
}

/**
 * Build the canvas draw operations that reproduce the preview exactly.
 *
 * `exportScale` grows the output bitmap (and every drawing coordinate) without
 * changing what is cropped. `dpr` is the device pixel ratio used by the W3C
 * path to render retina-crisp — pass 1 on hosts whose bitmap is not resizable.
 */
export function buildDrawOps(
  natural: CropNatural,
  frame: CropFrameRpx,
  transform: CropTransform,
  exportScale: number,
  dpr: number,
): CropDrawOps {
  const fw = rpxToPx(frame.width);
  const fh = rpxToPx(frame.height);
  const es = Number.isFinite(exportScale) && exportScale > 0 ? exportScale : 1;
  const d = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  // One combined factor maps a frame design-px coordinate to an output device
  // pixel. Every spatial field below is expressed in that same device-px unit,
  // so the rasterizer needs no extra ctx.scale(dpr) of its own.
  const unit = es * d;
  const logicW = fw * unit;
  const logicH = fh * unit;
  const cover = coverScale(natural, { width: fw, height: fh });
  const scale = transform.scale > 0 ? transform.scale : 1;

  const imgW = natural.width > 0 ? natural.width : 1;
  const imgH = natural.height > 0 ? natural.height : 1;

  return {
    outW: Math.max(1, Math.round(logicW)),
    outH: Math.max(1, Math.round(logicH)),
    translateX: logicW / 2 + rpxToPx(transform.offsetX) * unit,
    translateY: logicH / 2 + rpxToPx(transform.offsetY) * unit,
    rotateRad: (transform.rotate * Math.PI) / 180,
    drawScale: scale * unit * cover,
    imgW,
    imgH,
    destW: imgW,
    destH: imgH,
  };
}

/**
 * Clamp a pan offset so the scaled image always covers the frame — the
 * WeChat behaviour that stops the user dragging a blank edge into the crop.
 * Returns rpx. When the natural size is unknown the offset is left untouched.
 */
export function clampPan(
  natural: CropNatural | null,
  frame: CropFrameRpx,
  transform: CropTransform,
  offsetX: number,
  offsetY: number,
): { offsetX: number; offsetY: number } {
  if (natural === null || natural.width <= 0 || natural.height <= 0) {
    return { offsetX, offsetY };
  }
  const fw = rpxToPx(frame.width);
  const fh = rpxToPx(frame.height);
  const cover = coverScale(natural, { width: fw, height: fh });
  const scale = transform.scale > 0 ? transform.scale : 1;
  const rad = (transform.rotate * Math.PI) / 180;
  const halfW = fw / 2;
  const halfH = fh / 2;
  const dispW = natural.width * cover * scale;
  const dispH = natural.height * cover * scale;

  // Rotating the displayed rectangle changes its axis-aligned footprint.
  const footprintW = Math.abs(dispW * Math.cos(rad)) + Math.abs(dispH * Math.sin(rad));
  const footprintH = Math.abs(dispW * Math.sin(rad)) + Math.abs(dispH * Math.cos(rad));
  const maxX = Math.max(0, (footprintW - 2 * halfW) / 2) * RPX_PER_PX;
  const maxY = Math.max(0, (footprintH - 2 * halfH) / 2) * RPX_PER_PX;

  const clampAxis = (value: number, max: number): number =>
    Math.min(max, Math.max(-max, value)) || 0;

  return {
    offsetX: clampAxis(offsetX, maxX),
    offsetY: clampAxis(offsetY, maxY),
  };
}
