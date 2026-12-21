<script setup lang="ts">
/**
 * sn-img-cropper (uni-end / uni-app x) — a REAL image cropper.
 *
 * Reference library: wot-ui `wd-img-cropper`
 *   (https://wot-ui.cn/component/img-cropper.html)
 * Per AGENTS.md §112, the prop surface below mirrors wd-img-cropper 1:1 except
 * for the documented omissions. Anything new added here MUST also be added to
 * the reference list in AGENTS.md §112.
 *
 * File path follows uni-app easycom convention:
 *   components/sn-img-cropper/sn-img-cropper.vue
 * → auto-registered as `<sn-img-cropper>` in any .vue that uses it.
 *
 * ## The crop is real (deep refactor, AUI additive)
 *
 * The old component only reported geometry — it never touched a bitmap, which
 * is why it could not "really crop". Now `confirm` rasterizes the image through
 * `./sn-img-cropper-canvas.ts` (the 4-host canvas resolver proven in
 * `sn-qr-code`) and returns BOTH the cropped file (`path`, a temp file path on
 * MP / a data URL on W3C) AND its `base64`, together with the original geometry
 * fields. `sn-img-cropper-core.ts` holds the pure geometry so preview and
 * rasterization use the exact same transform.
 *
 * When no canvas surface is available (e.g. a bare docs preview without a
 * canvas host) rasterization rejects with a structured error, `cropError` is
 * emitted and `confirm` still reports geometry — the cropper never throws.
 *
 * ## WeChat-style layout (AUI additive)
 *
 * Full-bleed dark stage, a fixed crop window with rule-of-thirds grid + corner
 * brackets, a top cancel / confirm bar, a ratio-preset row and a bottom rotate
 * / reset toolbar — the familiar WeChat "编辑图片" screen. `shape="circle"`
 * swaps the grid for a circular guide (avatar cropping). Per the agreed
 * semantics the circle is a PREVIEW GUIDE ONLY: the exported bitmap stays
 * rectangular so hosts can apply their own masking.
 *
 * ## Additive props (AGENTS.md §112.3a)
 *
 *   - `shape: 'square' | 'circle'` — circular preview guide (avatar preset).
 *   - `ratioPresets: string[]` — the ratio chips shown above the toolbar.
 *   - `activeRatio` is internal, seeded from `aspectRatio`; tapping a chip
 *     emits `ratiochange` and resets the transform so the image re-fits.
 *
 * ## Gestures (CONTRIBUTING §2.5 / AGENTS.md §41)
 *
 * `@touchstart` / `@touchmove` / `@touchend` on the stage: two fingers spread
 * to zoom, one finger drags to pan. No `window.addEventListener`, no timer.
 * Once the natural image size is known (from the `<image>` load event) the pan
 * is clamped so the image always covers the crop window.
 *
 * Per AGENTS.md §32, this component handles rendering + interaction only.
 *
 * Usage:
 *   <sn-img-cropper v-model="visible" img-src="…" aspect-ratio="1:1"
 *     shape="circle" :ratio-presets="['1:1','3:4']" @confirm="onConfirm" />
 *
 * Not responsible for:
 *   - 图片上传 — 用 sn-upload
 *   - 裁剪结果的存储 — 由宿主处理 `confirm` 的 path / base64
 */

import {
  computed,
  getCurrentInstance,
  markRaw,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue';
import SnButton from '../sn-button/sn-button.vue';
import SnIcon from '../sn-icon/sn-icon.vue';
import type { IconData } from '../sn-icon/sn-icon.vue';
import SnPopup from '../sn-popup/sn-popup.vue';
import {
  clampPan,
  clamped,
  computeSourceRect,
  frameSizeRpx,
  legacySourceRect,
  parseRatio,
  ratioToString,
  type CropNatural,
  type CropTransform,
} from './sn-img-cropper-core';
import {
  rasterizeCrop,
  type CropRasterError,
} from './sn-img-cropper-canvas';

defineOptions({ name: 'SnImgCropper' });

/** Design px → rpx (750 design width, 1px = 2rpx — CONTRIBUTING §2.4). */
const RPX_PER_PX = 2;

/** Lowest zoom factor (the image may be shrunk below the frame). */
const MIN_SCALE = 0.5;

/** Smallest crop frame side in rpx, so the frame never collapses. */
const MIN_FRAME_SIDE = 200;

/** Long side of the crop frame in rpx. */
const LONG_FRAME_SIDE = 500;

/** Rotation step per tap of the rotate control, in degrees. */
const ROTATE_STEP = 90;

/** avatar preset — square window, show the circular guide. */
type CropShape = 'square' | 'circle';

/**
 * Rotate glyph — a circular arrow on the same 24×24 grid as the icon set.
 * Declared inline (like `sn-empty`'s built-in glyph) because `sn-icon-set.ts`
 * is a shared module this component must not extend.
 */
const ROTATE_GLYPH: IconData = markRaw({
  viewBox: '0 0 24 24',
  paths: ['M21 12a9 9 0 1 1-3-6.7', 'M21 3v6h-6'],
});

/** Gesture state captured on `touchstart`. */
interface GestureState {
  /** Finger count at gesture start. */
  fingers: number;
  /** Pointer position at gesture start. */
  startX: number;
  /** Pointer position at gesture start. */
  startY: number;
  /** Distance between the first two fingers at gesture start. */
  startDistance: number;
  /** Offset / scale at gesture start. */
  startOffsetX: number;
  startOffsetY: number;
  startScale: number;
}

/** `<image>` load event detail (uni reports the natural size here). */
interface ImageLoadDetail {
  detail?: { width?: number; height?: number };
}

/** Payload of `confirm` — geometry (back-compat) + the real cropped bitmap. */
export interface SnImgCropperResult {
  /** Applied horizontal offset in rpx. */
  offsetX: number;
  /** Applied vertical offset in rpx. */
  offsetY: number;
  /** Applied scale factor. */
  scale: number;
  /** Applied rotation in degrees. */
  rotate: number;
  /** Source rectangle covered by the frame, in source-image pixels. */
  source: { x: number; y: number; width: number; height: number };
  /** Frame size in rpx. */
  frame: { width: number; height: number };
  /** Cropped image path (temp file on MP, data URL on W3C). '' on failure. */
  path: string;
  /** Cropped image base64 (no data: prefix). '' when unavailable/failed. */
  base64: string;
  /** Cropped bitmap width in device px. */
  width: number;
  /** Cropped bitmap height in device px. */
  height: number;
  /** Actual export format. */
  fileType: 'png' | 'jpg';
  /** Preview shape used for this crop. */
  shape: CropShape;
  /** Ratio used for this crop, `"width:height"`. */
  ratio: string;
}

const props = withDefaults(
  defineProps<{
    /** Whether the cropper layer is visible (`v-model`). */
    modelValue?: boolean;
    /** Source image URL. */
    imgSrc?: string;
    /** Preview image width — a number is rpx, a string is used verbatim. */
    imgWidth?: number | string | undefined;
    /** Preview image height — a number is rpx, a string is used verbatim. */
    imgHeight?: number | string | undefined;
    /** Disable rotation entirely. */
    disabledRotate?: boolean;
    /** Maximum zoom factor. */
    maxScale?: number;
    /** Export image scale factor. */
    exportScale?: number;
    /** Export image quality, 0–1. */
    quality?: number;
    /** Export image type. */
    fileType?: 'png' | 'jpg';
    /** Cancel button label. */
    cancelButtonText?: string;
    /** Confirm button label. */
    confirmButtonText?: string;
    /** Crop-frame aspect ratio, `"width:height"`. */
    aspectRatio?: string;
    /** Custom class for the root node. */
    customClass?: string;
    /** Custom inline style for the root node. */
    customStyle?: string;

    /* ── AUI additive props (AGENTS.md §112.3a) ─────────────────────────── */

    /** Preview shape; `circle` shows a circular avatar guide (output is still square). */
    shape?: CropShape;
    /** Ratio chips shown above the toolbar. Empty hides the row. */
    ratioPresets?: string[];
    /** Title shown in the top bar. */
    title?: string;
  }>(),
  {
    modelValue: false,
    imgSrc: '',
    disabledRotate: false,
    maxScale: 3,
    cancelButtonText: '取消',
    confirmButtonText: '完成',
    aspectRatio: '1:1',
    imgWidth: undefined,
    imgHeight: undefined,
    exportScale: 1,
    quality: 0.92,
    fileType: 'png',
    customClass: '',
    customStyle: '',
    shape: 'square',
    ratioPresets: () => ['1:1', '4:3', '9:16'],
    title: '裁剪图片',
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', result: SnImgCropperResult): void;
  (e: 'cancel'): void;
  (e: 'imgloaded', payload: { src: string }): void;
  (e: 'imgloaderror', payload: { error: unknown }): void;
  (e: 'ratiochange', ratio: string): void;
  (e: 'cropError', error: CropRasterError): void;
}>();

const instance = getCurrentInstance();
/** Scope uni canvas lookups to this component on mini-programs. */
function componentScope(): unknown {
  return instance?.proxy ?? instance;
}

/** Unique canvas id — two croppers on one page must not collide. */
const canvasIdValue = computed(
  () => `sn-img-cropper-${instance?.uid ?? 0}`,
);
/** Template ref of the off-screen `<canvas>` (H5 / docs fallback surface). */
const canvasEl = ref<unknown>(null);

/* ── Geometry ──────────────────────────────────────────────────────────── */

/** Active ratio chip, seeded from `aspectRatio`. */
const activeRatio = ref(props.aspectRatio);
watch(
  () => props.aspectRatio,
  (value) => {
    activeRatio.value = value;
  },
);

/** Parsed active ratio; a malformed string falls back to 1:1. */
const ratio = computed(() => parseRatio(activeRatio.value));

/** A circular guide is always square (the exported bitmap is still square). */
const frame = computed(() =>
  props.shape === 'circle'
    ? { width: LONG_FRAME_SIDE, height: LONG_FRAME_SIDE }
    : frameSizeRpx(ratio.value, LONG_FRAME_SIDE, MIN_FRAME_SIDE),
);

/** Clamped maximum zoom. */
const maxScaleValue = computed(() =>
  Number.isFinite(props.maxScale) && props.maxScale > MIN_SCALE ? props.maxScale : 3,
);

/* ── Transform state ───────────────────────────────────────────────────── */

/** Horizontal offset in rpx. */
const offsetX = ref(0);
/** Vertical offset in rpx. */
const offsetY = ref(0);
/** Zoom factor. */
const scale = ref(1);
/** Rotation in degrees (always a multiple of `ROTATE_STEP`). */
const rotate = ref(0);
/** Gesture in progress; `null` at rest. */
const gesture = ref<GestureState | null>(null);
/** Natural image size, learned from the `<image>` load event. */
const natural = ref<CropNatural>({ width: 0, height: 0 });
/** Guard so a late raster callback cannot emit after unmount / a newer confirm. */
let disposed = false;
let confirmSeq = 0;

function currentTransform(): CropTransform {
  return {
    offsetX: offsetX.value,
    offsetY: offsetY.value,
    scale: scale.value,
    rotate: rotate.value,
  };
}

function clampScale(value: number): number {
  return clamped(value, MIN_SCALE, maxScaleValue.value, 3);
}

/** Reset offset / scale / rotation (mirrors wd-img-cropper `resetImg`). */
function resetImg(): void {
  offsetX.value = 0;
  offsetY.value = 0;
  scale.value = 1;
  rotate.value = 0;
  gesture.value = null;
}

/** Set the rotation, snapped to 90° steps; a no-op when rotation is disabled. */
function setRotate(deg: number): void {
  if (props.disabledRotate) return;
  rotate.value = (((Math.round(deg / ROTATE_STEP) * ROTATE_STEP) % 360) + 360) % 360;
}

/** One tap of the rotate control. */
function rotateByStep(): void {
  setRotate(rotate.value + ROTATE_STEP);
}

/** Select a ratio chip: update the active ratio and re-fit the image. */
function selectRatio(value: string): void {
  if (value === activeRatio.value) return;
  activeRatio.value = value;
  resetImg();
  emit('ratiochange', value);
}

/** Reopening the layer always starts from the reset transform. */
watch(
  () => props.modelValue,
  (isVisible) => {
    if (isVisible) resetImg();
  },
);

onBeforeUnmount(() => {
  disposed = true;
  confirmSeq += 1;
  gesture.value = null;
});

/* ── Gestures ──────────────────────────────────────────────────────────── */

/** Distance between the first two touches. */
function touchDistance(event: TouchEvent): number {
  const touches = Array.from(event.touches ?? []);
  const first = touches[0];
  const second = touches[1];
  if (first === undefined || second === undefined) return 0;
  return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
}

function onTouchStart(event: TouchEvent): void {
  const touches = Array.from(event.touches ?? []);
  const first = touches[0];
  gesture.value = {
    fingers: touches.length,
    startX: first?.clientX ?? 0,
    startY: first?.clientY ?? 0,
    startDistance: touchDistance(event),
    startOffsetX: offsetX.value,
    startOffsetY: offsetY.value,
    startScale: scale.value,
  };
}

function onTouchMove(event: TouchEvent): void {
  const state = gesture.value;
  if (state === null) return;
  const first = Array.from(event.touches ?? [])[0];
  if (first === undefined) return;

  // Two fingers: spread to zoom. One finger: drag to pan.
  if (state.fingers >= 2) {
    const distance = touchDistance(event);
    if (state.startDistance > 0 && distance > 0) {
      scale.value = clampScale(state.startScale * (distance / state.startDistance));
    }
    return;
  }
  const nextX = state.startOffsetX + (first.clientX - state.startX) * RPX_PER_PX;
  const nextY = state.startOffsetY + (first.clientY - state.startY) * RPX_PER_PX;
  const known =
    natural.value.width > 0 && natural.value.height > 0 ? natural.value : null;
  const pan = clampPan(known, frame.value, currentTransform(), nextX, nextY);
  offsetX.value = pan.offsetX;
  offsetY.value = pan.offsetY;
}

function onTouchEnd(): void {
  gesture.value = null;
}

/* ── Actions ───────────────────────────────────────────────────────────── */

/** Source rectangle the frame currently covers, in source-image pixels. */
function sourceRect(): SnImgCropperResult['source'] {
  if (natural.value.width > 0 && natural.value.height > 0) {
    return computeSourceRect(natural.value, frame.value, currentTransform());
  }
  return legacySourceRect(frame.value, currentTransform());
}

function toRasterError(error: unknown): CropRasterError {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return error as CropRasterError;
  }
  return { code: 'EXPORT_FAILED', message: 'crop rasterization failed', cause: error };
}

/** Confirm: rasterize the crop, then report path + base64 + geometry. */
async function onConfirm(): Promise<void> {
  const transform = currentTransform();
  const result: SnImgCropperResult = {
    offsetX: Math.round(transform.offsetX),
    offsetY: Math.round(transform.offsetY),
    scale: transform.scale,
    rotate: transform.rotate,
    source: sourceRect(),
    frame: { ...frame.value },
    path: '',
    base64: '',
    width: 0,
    height: 0,
    fileType: props.fileType,
    shape: props.shape,
    ratio: ratioToString(ratio.value),
  };

  const seq = ++confirmSeq;
  if (props.imgSrc !== '') {
    try {
      const raster = await rasterizeCrop({
        src: props.imgSrc,
        frame: frame.value,
        transform,
        natural: natural.value,
        exportScale: props.exportScale,
        canvasId: canvasIdValue.value,
        component: componentScope(),
        canvasEl: canvasEl.value,
        fileType: props.fileType,
        quality: props.quality,
      });
      if (disposed || seq !== confirmSeq) return;
      result.path = raster.path;
      result.base64 = raster.base64;
      result.width = raster.width;
      result.height = raster.height;
      result.fileType = raster.fileType;
    } catch (error) {
      if (disposed || seq !== confirmSeq) return;
      emit('cropError', toRasterError(error));
    }
  }

  emit('confirm', result);
  emit('update:modelValue', false);
}

function onCancel(): void {
  emit('cancel');
  emit('update:modelValue', false);
}

function onImgLoaded(event: Event): void {
  const detail = (event as unknown as ImageLoadDetail).detail;
  if (
    detail !== undefined &&
    typeof detail.width === 'number' &&
    typeof detail.height === 'number' &&
    detail.width > 0 &&
    detail.height > 0
  ) {
    natural.value = { width: detail.width, height: detail.height };
  }
  emit('imgloaded', { src: props.imgSrc });
}

function onImgError(event: Event): void {
  emit('imgloaderror', { error: event });
}

function onPopupModelUpdate(value: boolean): void {
  emit('update:modelValue', value);
}

/* ── Presentation ──────────────────────────────────────────────────────── */

/** Popup panel override: full-bleed, unpadded. */
const PANEL_STYLE = [
  'width: 100%',
  'height: 100%',
  'max-width: 100%',
  'max-height: 100%',
  'padding: 0',
].join('; ');

const rootClass = computed(() => [
  'sn-img-cropper',
  `sn-img-cropper--${props.shape}`,
  { 'sn-img-cropper--rotate-disabled': props.disabledRotate },
  props.customClass,
]);

const rootStyle = computed(() => (props.customStyle ? props.customStyle : undefined));

/**
 * Non-undefined view of `modelValue` for the popup binding — a bare prop
 * identifier types as `boolean | undefined` under `exactOptionalPropertyTypes`.
 */
const visibleValue = computed(() => props.modelValue);

const frameStyle = computed(
  () => `width: ${frame.value.width}rpx; height: ${frame.value.height}rpx`,
);

/** Resolve a preview length: a bare number is a px design value (→ rpx). */
function toPreviewLength(value: number | string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined;
  return typeof value === 'number' ? `${value * RPX_PER_PX}rpx` : value;
}

/** CSS transform applied to the preview image inside the crop window. */
const imageStyle = computed(() => {
  const parts = [
    `transform: translate(${offsetX.value}rpx, ${offsetY.value}rpx) scale(${scale.value}) rotate(${rotate.value}deg)`,
  ];
  const width = toPreviewLength(props.imgWidth);
  const height = toPreviewLength(props.imgHeight);
  if (width !== undefined) parts.push(`width: ${width}`);
  if (height !== undefined) parts.push(`height: ${height}`);
  return parts.join('; ');
});

const ariaLabel = computed(() =>
  props.imgSrc === '' ? 'image cropper' : `image cropper: ${props.imgSrc}`,
);

const isSquare = computed(() => props.shape === 'square');
/** Non-undefined ratio list for the template (exactOptionalPropertyTypes). */
const ratioList = computed<string[]>(() => props.ratioPresets ?? []);
const hasRatios = computed(() => ratioList.value.length > 0);
</script>

<template>
  <SnPopup
    :model-value="visibleValue"
    position="center"
    :z-index="100"
    :duration="200"
    :custom-style="PANEL_STYLE"
    @update:model-value="onPopupModelUpdate"
  >
    <view
      :class="rootClass"
      :style="rootStyle"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel"
    >
      <!-- WeChat-style top bar -->
      <view class="sn-img-cropper__topbar">
        <view class="sn-img-cropper__top-action" role="button" aria-label="cancel" @tap="onCancel">
          <text class="sn-img-cropper__top-text">{{ cancelButtonText }}</text>
        </view>
        <text class="sn-img-cropper__title">{{ title }}</text>
        <view
          class="sn-img-cropper__top-action sn-img-cropper__top-action--primary"
          role="button"
          aria-label="confirm"
          @tap="onConfirm"
        >
          <text class="sn-img-cropper__top-text">{{ confirmButtonText }}</text>
        </view>
      </view>

      <!-- Stage: image fills the crop window, grid / guide on top -->
      <view
        class="sn-img-cropper__stage"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchEnd"
      >
        <view class="sn-img-cropper__frame" :style="frameStyle">
          <image
            v-if="imgSrc"
            class="sn-img-cropper__image"
            :src="imgSrc"
            :style="imageStyle"
            mode="aspectFill"
            @load="onImgLoaded"
            @error="onImgError"
          />

          <!-- square: rule-of-thirds grid + corner brackets -->
          <view v-if="isSquare" class="sn-img-cropper__grid" aria-hidden="true">
            <view class="sn-img-cropper__grid-line sn-img-cropper__grid-line--v1" />
            <view class="sn-img-cropper__grid-line sn-img-cropper__grid-line--v2" />
            <view class="sn-img-cropper__grid-line sn-img-cropper__grid-line--h1" />
            <view class="sn-img-cropper__grid-line sn-img-cropper__grid-line--h2" />
          </view>
          <view v-if="isSquare" class="sn-img-cropper__corner sn-img-cropper__corner--tl" aria-hidden="true" />
          <view v-if="isSquare" class="sn-img-cropper__corner sn-img-cropper__corner--tr" aria-hidden="true" />
          <view v-if="isSquare" class="sn-img-cropper__corner sn-img-cropper__corner--bl" aria-hidden="true" />
          <view v-if="isSquare" class="sn-img-cropper__corner sn-img-cropper__corner--br" aria-hidden="true" />

          <!-- circle: avatar guide (preview only) -->
          <view v-if="!isSquare" class="sn-img-cropper__circle" aria-hidden="true" />
        </view>
      </view>

      <!-- Ratio presets -->
      <view v-if="hasRatios" class="sn-img-cropper__ratios">
        <view
          v-for="preset in ratioList"
          :key="preset"
          class="sn-img-cropper__ratio"
          :class="{ 'sn-img-cropper__ratio--active': preset === activeRatio }"
          role="button"
          :aria-label="`ratio-${preset}`"
          @tap="selectRatio(preset)"
        >
          <text class="sn-img-cropper__ratio-text">{{ preset }}</text>
        </view>
      </view>

      <!-- Bottom toolbar -->
      <view class="sn-img-cropper__toolbar">
        <view
          v-if="!disabledRotate"
          class="sn-img-cropper__tool"
          role="button"
          aria-label="rotate"
          @tap="rotateByStep"
        >
          <SnIcon :icon="ROTATE_GLYPH" :size="28" />
        </view>
        <view class="sn-img-cropper__tool" role="button" aria-label="reset" @tap="resetImg">
          <text class="sn-img-cropper__tool-text">重置</text>
        </view>
      </view>

      <!-- Legacy footer buttons (kept for wot-ui parity / accessibility) -->
      <view class="sn-img-cropper__footer">
        <view class="sn-img-cropper__action">
          <SnButton size="small" block @tap="onCancel">{{ cancelButtonText }}</SnButton>
        </view>
        <view class="sn-img-cropper__action">
          <SnButton size="small" block type="primary" @tap="onConfirm">
            {{ confirmButtonText }}
          </SnButton>
        </view>
      </view>

      <!-- Off-screen rasterization surface (never display:none on MP) -->
      <canvas
        ref="canvasEl"
        :id="canvasIdValue"
        :canvas-id="canvasIdValue"
        class="sn-img-cropper__canvas"
      />
    </view>
  </SnPopup>
</template>

<style scoped>
/* uni side: --sn-mp-* aliases only (rpx units). Direct --sn-web-* / --aui-*
 * forbidden (enforced by `pnpm snui token-check --dir packages/uni --end mp`). */

.sn-img-cropper {
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  background-color: var(--sn-mp-color-background-solid);
}

/* ── Top bar ───────────────────────────────────────────────────────────── */

.sn-img-cropper__topbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  min-height: 96rpx;
  padding: 0 var(--sn-mp-spacing-4);
  background-color: var(--sn-mp-color-background-elevated);
}

.sn-img-cropper__top-action {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 96rpx;
  padding: var(--sn-mp-spacing-2) var(--sn-mp-spacing-3);
}

.sn-img-cropper__title {
  color: var(--sn-mp-color-text-on-primary);
  font-size: var(--sn-mp-font-size-md);
  line-height: var(--sn-mp-font-line-height-normal);
}

.sn-img-cropper__top-text {
  color: var(--sn-mp-color-text-on-primary);
  font-size: var(--sn-mp-font-size-md);
  line-height: var(--sn-mp-font-line-height-normal);
}

.sn-img-cropper__top-action--primary .sn-img-cropper__top-text {
  color: var(--sn-mp-color-action-primary);
}

/* ── Stage + crop window ───────────────────────────────────────────────── */

.sn-img-cropper__stage {
  display: flex;
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.sn-img-cropper__frame {
  position: relative;
  box-sizing: border-box;
  overflow: hidden;
  border: 2rpx solid var(--sn-mp-color-text-on-primary);
  background-color: var(--sn-mp-color-background-overlay);
}

.sn-img-cropper--circle .sn-img-cropper__frame {
  border-radius: var(--sn-mp-radius-full);
}

.sn-img-cropper__image {
  width: 100%;
  height: 100%;
  transform-origin: center center;
}

/* ── Rule-of-thirds grid + corners (square) ───────────────────────────── */

.sn-img-cropper__grid {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  pointer-events: none;
}

.sn-img-cropper__grid-line {
  position: absolute;
  background-color: var(--sn-mp-color-text-on-primary);
  opacity: 0.5;
}

.sn-img-cropper__grid-line--v1,
.sn-img-cropper__grid-line--v2 {
  top: 0;
  bottom: 0;
  width: 2rpx;
}

.sn-img-cropper__grid-line--v1 {
  left: 33.33%;
}
.sn-img-cropper__grid-line--v2 {
  left: 66.66%;
}

.sn-img-cropper__grid-line--h1,
.sn-img-cropper__grid-line--h2 {
  right: 0;
  left: 0;
  height: 2rpx;
}

.sn-img-cropper__grid-line--h1 {
  top: 33.33%;
}
.sn-img-cropper__grid-line--h2 {
  top: 66.66%;
}

.sn-img-cropper__corner {
  position: absolute;
  width: 40rpx;
  height: 40rpx;
  border-color: var(--sn-mp-color-action-primary);
  border-style: solid;
  border-width: 0;
  pointer-events: none;
}

.sn-img-cropper__corner--tl {
  top: 0;
  left: 0;
  border-top-width: 8rpx;
  border-left-width: 8rpx;
}
.sn-img-cropper__corner--tr {
  top: 0;
  right: 0;
  border-top-width: 8rpx;
  border-right-width: 8rpx;
}
.sn-img-cropper__corner--bl {
  bottom: 0;
  left: 0;
  border-bottom-width: 8rpx;
  border-left-width: 8rpx;
}
.sn-img-cropper__corner--br {
  right: 0;
  bottom: 0;
  border-right-width: 8rpx;
  border-bottom-width: 8rpx;
}

/* ── Circle guide (preview only) ──────────────────────────────────────── */

.sn-img-cropper__circle {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  bottom: 8rpx;
  left: 8rpx;
  border: 2rpx solid var(--sn-mp-color-action-primary);
  border-radius: var(--sn-mp-radius-full);
  pointer-events: none;
}

/* ── Ratio presets ─────────────────────────────────────────────────────── */

.sn-img-cropper__ratios {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: var(--sn-mp-spacing-3);
  padding: var(--sn-mp-spacing-3) 0;
}

.sn-img-cropper__ratio {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 88rpx;
  padding: var(--sn-mp-spacing-2) var(--sn-mp-spacing-3);
  border-radius: var(--sn-mp-radius-full);
  background-color: var(--sn-mp-color-background-elevated);
}

.sn-img-cropper__ratio--active {
  background-color: var(--sn-mp-color-action-primary);
}

.sn-img-cropper__ratio-text {
  color: var(--sn-mp-color-text-on-primary);
  font-size: var(--sn-mp-font-size-sm);
  line-height: var(--sn-mp-font-line-height-normal);
}

/* ── Toolbar ───────────────────────────────────────────────────────────── */

.sn-img-cropper__toolbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: var(--sn-mp-spacing-8);
  padding: var(--sn-mp-spacing-4) 0;
}

.sn-img-cropper__tool {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 72rpx;
  min-height: 72rpx;
  padding: 0 var(--sn-mp-spacing-3);
  border-radius: var(--sn-mp-radius-full);
  background-color: var(--sn-mp-color-background-elevated);
  color: var(--sn-mp-color-text-on-primary);
}

.sn-img-cropper__tool-text {
  color: var(--sn-mp-color-text-on-primary);
  font-size: var(--sn-mp-font-size-sm);
  line-height: var(--sn-mp-font-line-height-normal);
}

/* ── Footer ────────────────────────────────────────────────────────────── */

.sn-img-cropper__footer {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--sn-mp-spacing-4);
  padding: var(--sn-mp-spacing-4) var(--sn-mp-spacing-5);
  padding-bottom: calc(var(--sn-mp-spacing-4) + env(safe-area-inset-bottom));
  background-color: var(--sn-mp-color-background-elevated);
}

.sn-img-cropper__action {
  flex: 1;
  min-width: 0;
}

/* ── Off-screen rasterization canvas ──────────────────────────────────── */

.sn-img-cropper__canvas {
  position: fixed;
  top: -10000rpx;
  left: -10000rpx;
  width: 2rpx;
  height: 2rpx;
  opacity: 0;
  pointer-events: none;
}
</style>
