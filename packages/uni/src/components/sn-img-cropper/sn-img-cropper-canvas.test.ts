/**
 * sn-img-cropper-canvas tests — real rasterization across the four canvas
 * hosts, with stubbed uni hosts and recording contexts (AGENTS.md §46).
 *
 * Proves the cropper no longer just reports geometry: `rasterizeCrop` draws the
 * image through the core draw ops and exports a path + base64.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { rasterizeCrop, type CropRasterOptions } from './sn-img-cropper-canvas';
import type { CropNatural, CropFrameRpx, CropTransform } from './sn-img-cropper-core';

const frame: CropFrameRpx = { width: 500, height: 500 };
const natural: CropNatural = { width: 1000, height: 1000 };
const transform: CropTransform = { offsetX: 0, offsetY: 0, scale: 1, rotate: 0 };

function baseOptions(overrides: Partial<CropRasterOptions> = {}): CropRasterOptions {
  return {
    src: 'https://cdn.example.com/photo.jpg',
    frame,
    transform,
    natural,
    exportScale: 1,
    canvasId: 'sn-crop-test',
    component: undefined,
    canvasEl: null,
    fileType: 'png',
    quality: 0.92,
    dprOverride: 1,
    ...overrides,
  };
}

interface Recording {
  calls: Array<{ method: string; args: unknown[]; fillStyle?: unknown }>;
  context: Record<string, unknown>;
}

function recordingContext(): Recording {
  const calls: Recording['calls'] = [];
  const state: { fillStyle: unknown } = { fillStyle: '' };
  const record = (method: string) => (...args: unknown[]) => {
    calls.push({ method, args, fillStyle: state.fillStyle });
  };
  const context: Record<string, unknown> = {
    fillRect: record('fillRect'),
    clearRect: record('clearRect'),
    save: record('save'),
    restore: record('restore'),
    translate: record('translate'),
    rotate: record('rotate'),
    scale: record('scale'),
    drawImage: record('drawImage'),
    draw: record('draw'),
    canvas: { width: 0, height: 0 },
  };
  Object.defineProperty(context, 'fillStyle', {
    get: () => state.fillStyle,
    set: (v: unknown) => {
      state.fillStyle = v;
    },
  });
  return { calls, context };
}

const host = globalThis as { uni?: Record<string, unknown> };
let previous: Record<string, unknown> | undefined;

function installHost(value: Record<string, unknown>): void {
  previous = host.uni;
  host.uni = value;
}

afterEach(() => {
  if (previous === undefined) delete host.uni;
  else host.uni = previous;
  previous = undefined;
  vi.restoreAllMocks();
});

describe('sn-img-cropper-canvas / classic uni (legacy context)', () => {
  it('draws the image and exports tempFilePath + base64', async () => {
    const recorder = recordingContext();
    installHost({
      getImageInfo: (o: {
        success: (r: unknown) => void;
        src: string;
      }) => o.success({ path: '/tmp/src.png', width: 1000, height: 1000 }),
      createCanvasContext: () => recorder.context,
      canvasToTempFilePath: (
        o: { success: (r: unknown) => void },
        _component: unknown,
      ) => o.success({ tempFilePath: '/tmp/cropped.png' }),
      getFileSystemManager: () => ({
        readFile: (o: { success: (r: unknown) => void }) => o.success({ data: 'QUJD' }),
      }),
      getSystemInfoSync: () => ({ uniPlatform: 'mp-weixin' }),
    });

    const result = await rasterizeCrop(baseOptions());

    expect(result.path).toBe('/tmp/cropped.png');
    expect(result.base64).toBe('QUJD');
    expect(result.width).toBe(250);
    expect(result.height).toBe(250);
    expect(result.fileType).toBe('png');

    const byMethod = (m: string) => recorder.calls.filter((c) => c.method === m);
    // core ops applied: translate to centre, identity rotate, cover scale,
    // drawImage with the local path, then the legacy draw() flush.
    expect(byMethod('translate')[0]?.args).toEqual([125, 125]);
    expect(byMethod('scale')[0]?.args).toEqual([0.25, 0.25]);
    expect(byMethod('drawImage')[0]?.args[0]).toBe('/tmp/src.png');
    expect(byMethod('draw')).toHaveLength(1);
    // png keeps transparency — no white fill
    expect(byMethod('fillRect')).toHaveLength(0);
    expect(byMethod('clearRect')).toHaveLength(1);
  });

  it('fills white before drawing a jpg', async () => {
    const recorder = recordingContext();
    installHost({
      getImageInfo: (o: { success: (r: unknown) => void }) =>
        o.success({ path: '/tmp/src.jpg', width: 800, height: 600 }),
      createCanvasContext: () => recorder.context,
      canvasToTempFilePath: (o: { success: (r: unknown) => void }) =>
        o.success({ tempFilePath: '/tmp/out.jpg' }),
      getSystemInfoSync: () => ({ uniPlatform: 'mp-weixin' }),
    });
    await rasterizeCrop(baseOptions({ fileType: 'jpg', quality: 0.8 }));
    const fill = recorder.calls.find((c) => c.method === 'fillRect');
    expect(fill).toBeDefined();
    expect(fill?.fillStyle).toBe('white');
  });

  it('rejects with EXPORT_FAILED when the host returns no path', async () => {
    const recorder = recordingContext();
    installHost({
      getImageInfo: (o: { success: (r: unknown) => void }) =>
        o.success({ path: '/tmp/src.png', width: 1000, height: 1000 }),
      createCanvasContext: () => recorder.context,
      canvasToTempFilePath: (o: { success: (r: unknown) => void }) => o.success({}),
      getSystemInfoSync: () => ({ uniPlatform: 'mp-weixin' }),
    });
    await expect(rasterizeCrop(baseOptions())).rejects.toMatchObject({
      code: 'EXPORT_FAILED',
    });
  });

  it('rejects with CAPABILITY_UNSUPPORTED when there is no canvas host', async () => {
    installHost({ getSystemInfoSync: () => ({ uniPlatform: 'mp-weixin' }) });
    await expect(rasterizeCrop(baseOptions())).rejects.toMatchObject({
      code: 'CAPABILITY_UNSUPPORTED',
    });
  });
});

describe('sn-img-cropper-canvas / uni-app x W3C host', () => {
  function installUniAppX(dataUrl = 'data:image/png;base64,QUJD') {
    const recorder = recordingContext();
    const element = {
      width: 0,
      height: 0,
      getContext: (type: string) => (type === '2d' ? recorder.context : null),
      toDataURL: () => dataUrl,
      // W3C path loads the source through createImage(); fire onload at once.
      createImage: () => ({
        width: 1000,
        height: 1000,
        set src(_value: string) {
          queueMicrotask(() => this.onload?.());
        },
        onload: null as null | (() => void),
        onerror: null,
      }),
    };
    installHost({
      getElementById: () => element,
      getDeviceInfo: () => ({ devicePixelRatio: 1 }),
      createCanvasContextAsync: () => undefined,
      createCanvasContext: () => undefined,
      getSystemInfoSync: () => ({ uniPlatform: 'app' }),
    });
    return { element, recorder };
  }

  it('exports a data URL + base64 from the W3C canvas', async () => {
    const { element, recorder } = installUniAppX();
    const result = await rasterizeCrop(baseOptions());
    expect(result.path).toBe('data:image/png;base64,QUJD');
    expect(result.base64).toBe('QUJD');
    // resizable bitmap sized to the draw ops
    expect(element.width).toBe(250);
    expect(element.height).toBe(250);
    // legacy draw() must NOT run on the W3C path
    expect(recorder.calls.some((c) => c.method === 'draw')).toBe(false);
  });

  it('uses the devicePixelRatio when no override is given', async () => {
    const { element } = installUniAppX();
    (host.uni as Record<string, unknown>)['getDeviceInfo'] = () => ({
      devicePixelRatio: 3,
    });
    const result = await rasterizeCrop(baseOptions({ dprOverride: undefined }));
    expect(element.width).toBe(750); // 250 * 3
    expect(result.width).toBe(750);
  });

  it('rejects EXPORT_FAILED when toDataURL returns a non-image URL', async () => {
    installUniAppX('about:blank');
    await expect(rasterizeCrop(baseOptions())).rejects.toMatchObject({
      code: 'EXPORT_FAILED',
    });
  });
});
