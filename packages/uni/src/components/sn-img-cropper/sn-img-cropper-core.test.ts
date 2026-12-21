/**
 * sn-img-cropper-core tests — pure crop geometry (no canvas, no uni host).
 *
 * Verifies the maths that keeps the preview and the real rasterization in
 * lock-step (AGENTS.md §46 — behaviour, stable numbers only).
 */

import { describe, it, expect } from 'vitest';
import {
  RPX_PER_PX,
  buildDrawOps,
  clampPan,
  clamped,
  computeSourceRect,
  coverScale,
  frameSizeRpx,
  legacySourceRect,
  parseRatio,
  ratioToString,
  rpxToPx,
  type CropFrameRpx,
  type CropNatural,
  type CropTransform,
} from './sn-img-cropper-core';

const identity: CropTransform = { offsetX: 0, offsetY: 0, scale: 1, rotate: 0 };

describe('sn-img-cropper-core / ratio + frame', () => {
  it('parses a ratio and falls back to 1:1 on garbage', () => {
    expect(parseRatio('16:9')).toEqual({ width: 16, height: 9 });
    expect(parseRatio('nonsense')).toEqual({ width: 1, height: 1 });
    expect(parseRatio('0:3')).toEqual({ width: 1, height: 1 });
    expect(parseRatio('4:0')).toEqual({ width: 1, height: 1 });
  });

  it('round-trips a ratio through its string form', () => {
    expect(ratioToString({ width: 3, height: 4 })).toBe('3:4');
  });

  it('sizes the frame by its long side and respects the min side', () => {
    expect(frameSizeRpx({ width: 1, height: 1 }, 500, 200)).toEqual({
      width: 500,
      height: 500,
    });
    const wide = frameSizeRpx({ width: 16, height: 9 }, 500, 200);
    expect(wide.width).toBe(500);
    expect(wide.height).toBe(281); // round(500*9/16)
    const tall = frameSizeRpx({ width: 9, height: 16 }, 500, 200);
    expect(tall.width).toBe(281);
    expect(tall.height).toBe(500);
    // an extreme ratio is clamped at the min side
    expect(frameSizeRpx({ width: 100, height: 1 }, 500, 200).height).toBe(200);
  });

  it('converts rpx to design px', () => {
    expect(RPX_PER_PX).toBe(2);
    expect(rpxToPx(500)).toBe(250);
  });
});

describe('sn-img-cropper-core / geometry helpers', () => {
  it('clamps values and falls back when not finite', () => {
    expect(clamped(5, 0, 3, 1)).toBe(3);
    expect(clamped(-5, 0, 3, 1)).toBe(0);
    expect(clamped(Number.NaN, 0, 3, 1)).toBe(1);
  });

  it('computes the aspect-fill cover scale', () => {
    const frame = { width: 250, height: 250 };
    // square image into square frame → 1
    expect(coverScale({ width: 1000, height: 1000 }, frame)).toBeCloseTo(0.25);
    // wide image → height dominates
    expect(coverScale({ width: 4000, height: 2000 }, frame)).toBeCloseTo(0.125);
  });
});

describe('sn-img-cropper-core / source rectangle', () => {
  const frame: CropFrameRpx = { width: 500, height: 500 }; // 250 design px
  const natural: CropNatural = { width: 1000, height: 1000 };

  it('legacy rect matches the original geometry-only numbers', () => {
    expect(legacySourceRect(frame, identity)).toEqual({
      x: 0,
      y: 0,
      width: 250,
      height: 250,
    });
    expect(legacySourceRect(frame, { ...identity, scale: 2 }).width).toBe(125);
  });

  it('accurate rect at identity is the centred cover region', () => {
    // coverScale for 1000² into 250² = 0.25 → frame covers 250/0.25 = 1000 px
    const rect = computeSourceRect(natural, frame, identity);
    expect(rect.x).toBe(0);
    expect(rect.y).toBe(0);
    expect(rect.width).toBe(1000);
    expect(rect.height).toBe(1000);
  });

  it('a wider natural image crops to a centred region', () => {
    // 4000×2000 into 250² → cover 0.125 → frame covers 2000×2000,
    // centred horizontally in the 4000-wide source: x = 1000.
    const rect = computeSourceRect({ width: 4000, height: 2000 }, frame, identity);
    expect(rect.width).toBe(2000);
    expect(rect.height).toBe(2000);
    expect(rect.x).toBe(1000);
    expect(rect.y).toBe(0);
  });

  it('zoom halves the covered source region', () => {
    const rect = computeSourceRect(natural, frame, { ...identity, scale: 2 });
    expect(rect.width).toBe(500);
    expect(rect.height).toBe(500);
  });

  it('a 90° rotation keeps a square frame square', () => {
    const rect = computeSourceRect(natural, frame, { ...identity, rotate: 90 });
    expect(rect.width).toBe(1000);
    expect(rect.height).toBe(1000);
  });

  it('panning shifts the covered region', () => {
    // offset 100rpx = 50 design px. At cover 0.25 that is 200 source px.
    const rect = computeSourceRect(natural, frame, { ...identity, offsetX: 100 });
    expect(rect.x).toBe(-200);
  });
});

describe('sn-img-cropper-core / draw operations', () => {
  const frame: CropFrameRpx = { width: 500, height: 500 };
  const natural: CropNatural = { width: 1000, height: 1000 };

  it('builds device-pixel ops at identity', () => {
    const ops = buildDrawOps(natural, frame, identity, 1, 1);
    expect(ops.outW).toBe(250);
    expect(ops.outH).toBe(250);
    // centre + offset (0)
    expect(ops.translateX).toBe(125);
    expect(ops.translateY).toBe(125);
    expect(ops.rotateRad).toBe(0);
    // cover 0.25 * scale 1 * unit 1
    expect(ops.drawScale).toBeCloseTo(0.25);
    expect(ops.imgW).toBe(1000);
    expect(ops.imgH).toBe(1000);
  });

  it('exportScale and dpr scale the bitmap and every coordinate together', () => {
    const ops = buildDrawOps(natural, frame, identity, 2, 3);
    expect(ops.outW).toBe(1500); // 250 * 2 * 3
    expect(ops.outH).toBe(1500);
    expect(ops.translateX).toBe(750);
    expect(ops.drawScale).toBeCloseTo(0.25 * 6);
  });

  it('offset is converted rpx → device px', () => {
    const ops = buildDrawOps(natural, frame, { ...identity, offsetX: 100 }, 1, 1);
    // 100rpx = 50px, added to the 125px centre
    expect(ops.translateX).toBe(175);
  });

  it('rotation is expressed in radians', () => {
    const ops = buildDrawOps(natural, frame, { ...identity, rotate: 90 }, 1, 1);
    expect(ops.rotateRad).toBeCloseTo(Math.PI / 2);
  });
});

describe('sn-img-cropper-core / pan clamping', () => {
  const frame: CropFrameRpx = { width: 500, height: 500 };

  it('leaves the offset untouched when the natural size is unknown', () => {
    expect(clampPan(null, frame, identity, 999, 999)).toEqual({
      offsetX: 999,
      offsetY: 999,
    });
  });

  it('clamps pan so a scaled image still covers a square frame', () => {
    // square image, cover 0.25 → disp 250px, equals frame → no free pan
    const natural: CropNatural = { width: 1000, height: 1000 };
    expect(clampPan(natural, frame, identity, 400, -400)).toEqual({
      offsetX: 0,
      offsetY: 0,
    });
    // zoom to 2 → disp 500px → 125px free each side = 250rpx
    const zoomed: CropTransform = { ...identity, scale: 2 };
    const pan = clampPan(natural, frame, zoomed, 999, 0);
    expect(pan.offsetX).toBeCloseTo(250);
  });

  it('a wide image allows horizontal pan but not vertical', () => {
    // 4000×2000 into 250² → cover 0.125 → disp 500×250, frame 250×250
    const natural: CropNatural = { width: 4000, height: 2000 };
    const pan = clampPan(natural, frame, identity, 999, 999);
    expect(pan.offsetX).toBeCloseTo(250); // (500-250)/2 px = 125px = 250rpx
    expect(pan.offsetY).toBe(0);
  });
});
