<script setup lang="ts">
/**
 * sn-input-number (uni-end) — numeric stepper with an editable field.
 *
 * Reference library: wot-ui `wd-input-number` (v2)
 *   (https://wot-ui.cn/component/input-number.html)
 * Per AGENTS.md §112, the prop surface below mirrors wd-input-number 1:1.
 * Anything new added here MUST also be added to the reference list in
 * AGENTS.md §112.
 *
 * File path follows uni-app easycom convention:
 *   components/sn-input-number/sn-input-number.vue
 * → auto-registered as `<sn-input-number>` in any .vue that uses it.
 *
 * ## Visual contract (wd-input-number v2)
 *
 * Three segments joined edge to edge — minus / field / plus — each carrying
 * its own fill and corner radius; the root is transparent and layout-only, so
 * a stretched flex parent can never turn the control into a full-width track.
 * Segment fills live on the segments (not the root) for the same reason.
 *
 *   - `default`       soft fill, 1px reverse-fill dividers between segments
 *   - `outline`       soft fill, outer hairline border, no dividers
 *   - `outline-split` soft fill, short hairline dividers, no outer border
 *   - `primary`       minus = primary hairline outline, plus = primary fill
 *   - `circle`        gray pill track, white circular end buttons (additive)
 *
 * `buttonColor` (additive) overrides the action fill on any theme and flips
 * the glyph to the on-primary color.
 *
 * `size` (additive) scales action / field / font / glyph / divider through
 * root custom properties; `medium` is the original 56/72/56rpx geometry.
 *
 * `animation` (additive) rolls the field text vertically on every committed
 * change — increase rolls up, decrease rolls down. The roll is a two-slot
 * track stepped by one field height (percentage transform, so it matches every
 * size preset) under an `overflow: hidden` viewport; a fresh track node
 * (remount key) makes the CSS animation replay on consecutive rolls.
 *
 * Glyphs are `SnIcon` (not `::before` / `::after`): the uni-app x CSS
 * transform drops pseudo-elements, so drawing the +/- bars in CSS would leave
 * the uvue build with blank buttons.
 *
 * ## Timers (AGENTS.md §41)
 *
 * `longPress` runs one `setInterval` while a button is held. It is cleared on
 * `touchend` / `touchcancel`, on unmount, before every new press, and — via
 * `touchmove` — as soon as the held finger travels away from its start point
 * (touch events keep firing on the press-start element after the finger
 * leaves it, so without the move check the stepper would keep counting).
 *
 * `animation` runs one `setTimeout` per roll to unmount the roll layer when
 * the CSS animation lands. It is cleared on unmount and before every new
 * roll (a mid-roll change restarts the roll rather than stacking timers).
 *
 * ## Value model
 *
 * `v-model` accepts `number | string` (wot-ui parity). Every commit path
 * (minus / plus / typing / blur) funnels through `commit()`, which:
 *   1. clamps into `[min, max]`,
 *   2. snaps to `step` when `stepStrictly` is on,
 *   3. rounds to `precision` decimals,
 *   4. asks `beforeChange` for permission (sync or async),
 *   5. emits `update:modelValue` + `change`.
 *
 * `allowNull` lets the field hold `''` (an explicit "empty" state) — the
 * numeric bounds are skipped in that case, which is exactly wd-input-number's
 * `allow-null` contract.
 *
 * Per AGENTS.md §32 this component handles rendering + interaction only.
 *
 * Not responsible for:
 *   - 表单校验 / 错误文案 — 用 sn-form-item
 *   - 金额格式化 / 千分位 — 由宿主格式化后传入
 */

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import SnIcon from '../sn-icon/sn-icon.vue';
import { Minus as MinusIcon, Plus as PlusIcon } from '../sn-icon/sn-icon-set';

defineOptions({ name: 'SnInputNumber' });

/** wot-ui `InputNumberTheme` + the AUI-additive `circle` (AGENTS.md §112.3a). */
type InputNumberTheme = 'default' | 'outline' | 'outline-split' | 'primary' | 'circle';

/** AUI-additive size presets, named after the web `SnInputNumber` scale. */
type InputNumberSize = 'mini' | 'tiny' | 'small' | 'medium' | 'large';

const props = withDefaults(
  defineProps<{
    /* ── wot-ui `wd-input-number` 1:1 surface ───────────────────────────── */

    /** Bound value (`v-model`). */
    modelValue?: number | string;
    /** Lower bound. */
    min?: number;
    /** Upper bound. */
    max?: number;
    /** Increment / decrement step. */
    step?: number;
    /** Snap every committed value onto the `step` grid. */
    stepStrictly?: boolean;
    /** Decimal places kept after every commit. */
    precision?: number | string;
    /** Disables the whole stepper. */
    disabled?: boolean;
    /** Disables the editable field only (buttons stay live). */
    disableInput?: boolean;
    /** Disables the minus button only. */
    disableMinus?: boolean;
    /** Disables the plus button only. */
    disablePlus?: boolean;
    /** Hide the field — buttons only. */
    withoutInput?: boolean;
    /** Field width. A number is treated as an rpx design value. */
    inputWidth?: number | string | undefined;
    /** Allow the field to hold an empty string. */
    allowNull?: boolean;
    /** Placeholder shown while the field is empty. */
    placeholder?: string;
    /** Auto-scroll the page when the soft keyboard covers the field. */
    adjustPosition?: boolean;
    /**
     * Veto hook for every value change. Returning `false` (or resolving
     * `false`) keeps the current value.
     */
    beforeChange?: ((value: number | string) => boolean | Promise<boolean>) | undefined;
    /** Repeat the step while the button is held down. */
    longPress?: boolean;
    /** Emit while typing; `false` commits on blur / button only. */
    immediateChange?: boolean;
    /** Emit a corrected value on mount (clamped / snapped / rounded). */
    updateOnInit?: boolean;
    /** Native keyboard type for the field. */
    inputType?: 'number' | 'digit';
    /** Visual theme. */
    theme?: InputNumberTheme;
    /** Visual size preset (AUI additive; mirrors the web SnInputNumber scale). */
    size?: InputNumberSize;
    /** Fully rounded action buttons. */
    round?: boolean;
    /** Class on the root node. */
    customClass?: string;
    /** Inline style on the root node. */
    customStyle?: string;

    /* ── AUI additive (AGENTS.md §112.3a) ────────────────────────────────── */

    /**
     * Action-button fill — any CSS color or `var(--sn-mp-color-*)` token.
     * Overrides every theme's button fill; the glyph flips to the on-primary
     * color (naive-ui `color` semantics — intended for saturated hues such as
     * `var(--sn-mp-color-action-primary)`).
     */
    buttonColor?: string | undefined;
    /**
     * Roll the field text vertically on every committed value change —
     * increase rolls up, decrease rolls down (AUI additive; wd-input-number
     * has no animation surface). Typing drafts never roll; the first value
     * observed at mount (including the `updateOnInit` correction) does not
     * roll either.
     */
    animation?: boolean;
  }>(),
  {
    modelValue: 0,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    step: 1,
    stepStrictly: false,
    precision: 0,
    disabled: false,
    disableInput: false,
    disableMinus: false,
    disablePlus: false,
    withoutInput: false,
    inputWidth: undefined,
    allowNull: false,
    placeholder: '',
    adjustPosition: true,
    beforeChange: undefined,
    longPress: false,
    immediateChange: true,
    updateOnInit: true,
    inputType: 'digit',
    theme: 'default',
    size: 'medium',
    round: false,
    customClass: '',
    customStyle: '',
    buttonColor: undefined,
    animation: false,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | string): void;
  (e: 'change', payload: { value: number | string }): void;
  (e: 'focus', payload: { value: number | string; height: number }): void;
  (e: 'blur', payload: { value: number | string }): void;
}>();

/* ── Value maths ───────────────────────────────────────────────────────── */

const precisionValue = computed(() => {
  const parsed = Number(props.precision);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
});

/** Current value as a number. `''` / `null` (the `allowNull` unset state) → `NaN`. */
const numericValue = computed<number>(() => {
  // `Number('') === 0` would masquerade the unset state as a real 0 and make
  // `updateOnInit` overwrite a deliberate empty with `min` — guard it out.
  if (props.modelValue === '' || props.modelValue === null) return Number.NaN;
  const parsed = Number(props.modelValue);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
});

function round(value: number): number {
  const factor = 10 ** precisionValue.value;
  return Math.round(value * factor) / factor;
}

/** Decimal places of a positive step (`0.1` → 1), used for float-safe maths. */
function stepPrecisionOf(step: number): number {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

/**
 * Snap onto the `step` grid anchored at zero — the wd-input-number contract
 * (`step: 2` → …, 4, 6, 8, …), NOT `min + k * step`. Anchoring at `min` would
 * emit values that are not multiples of `step` (min 3 / step 2 → 5).
 */
function snapToStep(value: number, step: number): number {
  const factor = 10 ** stepPrecisionOf(step);
  return (Math.round(value / step) * factor * step) / factor;
}

/** Smallest / largest step multiple that still sits inside `[min, max]`. */
function strictBound(value: number, step: number): number {
  const factor = 10 ** stepPrecisionOf(step);
  if (value < props.min) {
    const minSteps = Math.ceil((props.min * factor) / (step * factor));
    const candidate = (minSteps * step * factor) / factor;
    if (candidate <= props.max) return candidate;
  }
  const maxSteps = Math.floor((props.max * factor) / (step * factor));
  return (maxSteps * step * factor) / factor;
}

/** Clamp + snap + round. Pure — used by `commit`, `canStep` and `updateOnInit`. */
function normalize(raw: number): number {
  if (!props.stepStrictly || props.step <= 0) {
    return round(Math.min(Math.max(raw, props.min), props.max));
  }
  const snapped = snapToStep(raw, props.step);
  const inRange = snapped >= props.min && snapped <= props.max;
  return round(inRange ? snapped : strictBound(snapped, props.step));
}

/** Can the value move by `direction`? Strict mode compares normalized targets. */
function canStep(direction: 1 | -1): boolean {
  if (props.disabled) return false;
  if (direction === 1 && props.disablePlus) return false;
  if (direction === -1 && props.disableMinus) return false;
  const current = numericValue.value;
  if (!Number.isFinite(current)) return true;
  const candidate = normalize(current + direction * props.step);
  return direction === 1 ? candidate > current : candidate < current;
}

async function commit(next: number | string): Promise<boolean> {
  if (props.disabled) return false;
  let resolved: number | string = next;
  if (next === '' || next === null) {
    if (!props.allowNull) return false;
    resolved = '';
  } else {
    const numeric = Number(next);
    if (!Number.isFinite(numeric)) return false;
    resolved = normalize(numeric);
  }
  if (props.beforeChange) {
    const verdict = await props.beforeChange(resolved);
    if (verdict === false) return false;
  }
  if (resolved === props.modelValue) return false;
  emit('update:modelValue', resolved);
  emit('change', { value: resolved });
  return true;
}

async function stepBy(direction: 1 | -1): Promise<void> {
  if (!canStep(direction)) return;
  const base = Number.isFinite(numericValue.value) ? numericValue.value : props.min;
  await commit(base + direction * props.step);
}

function onMinus(): void {
  if (consumePressTap()) return;
  void stepBy(-1);
}

function onPlus(): void {
  if (consumePressTap()) return;
  void stepBy(1);
}

/* ── Field ─────────────────────────────────────────────────────────────── */

const draft = ref<string | null>(null);

/** Text shown in the field — the draft while typing, else the model value. */
const displayValue = computed<string>(() => {
  if (draft.value !== null) return draft.value;
  const current = props.modelValue;
  if (current === '' || current === null || current === undefined) return '';
  return String(current);
});

function onInput(event: Event): void {
  if (props.disabled || props.disableInput) return;
  const target = event.target as HTMLInputElement;
  const raw = target.value;
  draft.value = raw;
  if (!props.immediateChange) return;
  if (raw === '') {
    void commit('');
    return;
  }
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) return;
  // While typing, keep the in-range value only — a half-typed "12" of "120"
  // must not be clamped up to `min` on the first keystroke.
  if (numeric < props.min || numeric > props.max) return;
  void commit(numeric);
}

function onFieldBlur(event: Event): void {
  const raw = draft.value;
  draft.value = null;
  if (raw !== null) {
    if (raw === '') void commit('');
    else void commit(raw);
  }
  void event;
  emit('blur', { value: props.modelValue });
}

function onFieldFocus(): void {
  emit('focus', { value: props.modelValue, height: 0 });
}

/* ── Long press (AGENTS.md §41 — one timer, always cleared) ────────────── */

let pressTimer: ReturnType<typeof setInterval> | null = null;
/**
 * Set once the repeat interval has stepped — the `@tap` that always follows
 * a long-press release must not add one extra step (same trap as the
 * `consumeTap` flag in sn-keyboard-keys).
 */
let pressTicked = false;
/** Viewport point where the held press began — origin for the move-away check. */
let pressOrigin: { x: number; y: number } | null = null;

/**
 * Finger travel (px) that reads as "moved off the button" — the repeat pauses
 * (touch events keep firing on the press-start element after the finger
 * leaves it, so without this the stepper keeps counting). The 28px button
 * leaves ≤14px of slack from a center touch; 8px sits well above hold jitter
 * (~1–2px) while catching every real exit. A paused press restarts only with
 * a new touch — deliberate (predictable over clever, AGENTS.md §85).
 */
const PRESS_CANCEL_DISTANCE_PX = 8;

/** Minimal touch shape shared by uni's H5 / MP / App event payloads. */
interface PressTouch {
  clientX: number;
  clientY: number;
}
/** `ArrayLike` — uni's `TouchList` is index-based, not a real array. */
type PressTouchEvent = { touches?: ArrayLike<PressTouch> };

/** Consume the trailing tap after a long-press repeat; true = swallow it. */
function consumePressTap(): boolean {
  if (!pressTicked) return false;
  pressTicked = false;
  return true;
}

function clearPressTimer(): void {
  if (pressTimer !== null) {
    clearInterval(pressTimer);
    pressTimer = null;
  }
}

function onPressStart(direction: 1 | -1, event?: PressTouchEvent): void {
  if (!props.longPress) return;
  const touch = event?.touches?.[0];
  pressOrigin = touch ? { x: touch.clientX, y: touch.clientY } : null;
  clearPressTimer();
  pressTicked = false;
  pressTimer = setInterval(() => {
    if (!canStep(direction)) {
      clearPressTimer();
      return;
    }
    pressTicked = true;
    void stepBy(direction);
  }, 120);
}

/** Pause the repeat once the held finger travels away from its start point. */
function onPressMove(event?: PressTouchEvent): void {
  if (pressTimer === null) return;
  const touch = event?.touches?.[0];
  if (!touch || !pressOrigin) return;
  const dx = touch.clientX - pressOrigin.x;
  const dy = touch.clientY - pressOrigin.y;
  if (dx * dx + dy * dy > PRESS_CANCEL_DISTANCE_PX * PRESS_CANCEL_DISTANCE_PX) {
    clearPressTimer();
  }
}

function onPressEnd(): void {
  clearPressTimer();
}

/* ── Roll animation (additive `animation`, AGENTS.md §112.3a) ───────────── */

/** One committed change visualised as a vertical odometer roll. */
interface RollState {
  /** Remount key — a fresh node makes the CSS animation replay on re-rolls. */
  seq: number;
  from: string;
  to: string;
  dir: 'up' | 'down';
}

/** Matches the CSS duration below; the layer unmounts when the roll lands. */
const ROLL_DURATION_MS = 320;

const roll = ref<RollState | null>(null);
let rollTimer: ReturnType<typeof setTimeout> | null = null;
let rollSeq = 0;
/** Changes observed before mount are `updateOnInit` corrections — not steps. */
let rollMounted = false;

function clearRollTimer(): void {
  if (rollTimer !== null) {
    clearTimeout(rollTimer);
    rollTimer = null;
  }
}

function startRoll(from: string, to: string, dir: 'up' | 'down'): void {
  clearRollTimer();
  roll.value = { seq: ++rollSeq, from, to, dir };
  rollTimer = setTimeout(() => {
    roll.value = null;
    rollTimer = null;
  }, ROLL_DURATION_MS);
}

/** Track slot order: `from` on top for a roll-up, below for a roll-down. */
const rollSlots = computed<string[]>(() => {
  if (roll.value === null) return [];
  return roll.value.dir === 'up'
    ? [roll.value.from, roll.value.to]
    : [roll.value.to, roll.value.from];
});

watch(
  () => props.modelValue,
  (next, prev) => {
    if (!rollMounted || !props.animation || props.withoutInput || props.disabled) return;
    // The user is typing — the field shows the draft and a roll would fight it.
    if (draft.value !== null) return;
    // `''` / `null` are the deliberate allowNull unset state (`Number('') === 0`
    // would masquerade it as a real 0), same guard as `numericValue`.
    if (prev === '' || prev === null || next === '' || next === null) return;
    const from = Number(prev);
    const to = Number(next);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from === to) return;
    startRoll(String(prev), String(next), to > from ? 'up' : 'down');
  },
);

onMounted(() => {
  rollMounted = true;
});

onBeforeUnmount(() => {
  clearPressTimer();
  clearRollTimer();
});

/* ── Presentation ──────────────────────────────────────────────────────── */

const rootClass = computed(() => [
  'sn-input-number',
  `sn-input-number--${props.theme}`,
  `sn-input-number--${props.size}`,
  {
    'sn-input-number--disabled': props.disabled,
    'sn-input-number--round': props.round,
    'sn-input-number--without-input': props.withoutInput,
  },
  props.customClass,
]);

const rootStyle = computed(() => props.customStyle || undefined);

/** Glyph size follows the size preset (medium keeps the original 24rpx). */
const iconSize = computed<string>(() => {
  switch (props.size) {
    case 'mini':
      return '18rpx';
    case 'tiny':
      return '20rpx';
    case 'small':
      return '22rpx';
    case 'large':
      return '28rpx';
    default:
      return '24rpx';
  }
});

/** Per-button inline fill — `buttonColor` overrides every theme's fill. */
const actionStyle = computed(() => {
  if (!props.buttonColor) return undefined;
  return `background-color: ${props.buttonColor}; color: var(--sn-mp-color-text-on-primary);`;
});

const fieldWidthStyle = computed(() => {
  if (props.inputWidth === undefined || props.inputWidth === '') return undefined;
  const width =
    typeof props.inputWidth === 'number' ? `${props.inputWidth * 2}rpx` : props.inputWidth;
  return `width: ${width}`;
});

const minusDisabled = computed(() => !canStep(-1));
const plusDisabled = computed(() => !canStep(1));
const fieldDisabled = computed(() => props.disabled || props.disableInput);

/* Emit the corrected value once on mount (wd-input-number `update-on-init`). */
if (props.updateOnInit) {
  const current = numericValue.value;
  if (Number.isFinite(current)) {
    const fixed = normalize(current);
    if (fixed !== props.modelValue) {
      emit('update:modelValue', fixed);
      emit('change', { value: fixed });
    }
  }
}
</script>

<template>
  <view
    :class="rootClass"
    :style="rootStyle"
    :data-snui-component="'input-number'"
    role="group"
    :aria-disabled="disabled ? 'true' : undefined"
  >
    <view
      :class="[
        'sn-input-number__action',
        'sn-input-number__minus',
        { 'sn-input-number__action--disabled': minusDisabled },
      ]"
      :style="actionStyle"
      role="button"
      aria-label="decrease"
      :aria-disabled="minusDisabled ? 'true' : undefined"
      :tabindex="minusDisabled ? -1 : 0"
      @tap="onMinus"
      @touchstart="onPressStart(-1, $event)"
      @touchmove="onPressMove"
      @touchend="onPressEnd"
      @touchcancel="onPressEnd"
    >
      <view class="sn-input-number__action-divider" aria-hidden="true" />
      <SnIcon :icon="MinusIcon" :size="iconSize" />
    </view>

    <view v-if="!withoutInput" class="sn-input-number__inner">
      <input
        class="sn-input-number__field"
        :class="{ 'sn-input-number__field--rolling': roll !== null }"
        :style="fieldWidthStyle"
        :type="inputType"
        :value="displayValue"
        :placeholder="placeholder"
        :disabled="fieldDisabled"
        :aria-label="placeholder || 'number input'"
        :adjust-position="adjustPosition"
        @input="onInput"
        @focus="onFieldFocus"
        @blur="onFieldBlur"
      />
      <!-- Roll viewport (additive `animation`): covers the field while a roll
           plays, then unmounts back to the plain input. Track slots render
           [from, to] for a roll-up and [to, from] for a roll-down. -->
      <view v-if="roll !== null" class="sn-input-number__roll" aria-hidden="true">
        <view
          :key="roll.seq"
          class="sn-input-number__roll-track"
          :class="`sn-input-number__roll-track--${roll.dir}`"
        >
          <text
            v-for="(text, i) in rollSlots"
            :key="i"
            class="sn-input-number__roll-text"
          >{{ text }}</text>
        </view>
      </view>
    </view>

    <view
      :class="[
        'sn-input-number__action',
        'sn-input-number__plus',
        { 'sn-input-number__action--disabled': plusDisabled },
      ]"
      :style="actionStyle"
      role="button"
      aria-label="increase"
      :aria-disabled="plusDisabled ? 'true' : undefined"
      :tabindex="plusDisabled ? -1 : 0"
      @tap="onPlus"
      @touchstart="onPressStart(1, $event)"
      @touchmove="onPressMove"
      @touchend="onPressEnd"
      @touchcancel="onPressEnd"
    >
      <view class="sn-input-number__action-divider" aria-hidden="true" />
      <SnIcon :icon="PlusIcon" :size="iconSize" />
    </view>
  </view>
</template>

<style scoped>
/* uni side: --sn-mp-* aliases only (rpx units).
 *
 * Layout mirrors wot-ui v2 `wd-input-number`: 28px action / 36px field /
 * 28px action at the 750rpx design width → 56 / 72 / 56rpx. The root is
 * transparent and carries no padding; fills and hairline radii live on the
 * three segments, so the control keeps its intrinsic width inside a flex
 * parent that stretches its children. */

.sn-input-number {
  /* Size metrics (AUI additive `size`). One slot per dimension; the preset
   * classes below override them. `medium` keeps the original 56/72/56rpx
   * geometry, so the default rendering is unchanged. */
  --sn-input-number-action-size: 56rpx;
  --sn-input-number-field-width: 72rpx;
  --sn-input-number-height: 56rpx;
  --sn-input-number-font-size: var(--sn-mp-font-size-md);
  --sn-input-number-split-divider-height: 36rpx;
  display: inline-flex;
  align-items: center;
  /* As a flex item the root would otherwise be blockified and stretched by
   * `align-items: stretch` parents — bordered / tinted customClass /
   * customStyle roots then render a full-width empty shell around the
   * left-packed segments. Shrink to the segments instead; an explicit width
   * (customStyle / customClass) still stretches, and the inner segment then
   * absorbs the extra space. */
  align-self: flex-start;
  font-family: inherit;
  line-height: 1;
  user-select: none;
}

/* Size presets — mirrored by the root `sn-input-number--<size>` class. */
.sn-input-number--mini {
  --sn-input-number-action-size: 40rpx;
  --sn-input-number-field-width: 48rpx;
  --sn-input-number-height: 40rpx;
  --sn-input-number-font-size: 22rpx;
  --sn-input-number-split-divider-height: 24rpx;
}

.sn-input-number--tiny {
  --sn-input-number-action-size: 44rpx;
  --sn-input-number-field-width: 56rpx;
  --sn-input-number-height: 44rpx;
  --sn-input-number-font-size: 24rpx;
  --sn-input-number-split-divider-height: 28rpx;
}

.sn-input-number--small {
  --sn-input-number-action-size: 48rpx;
  --sn-input-number-field-width: 64rpx;
  --sn-input-number-height: 48rpx;
  --sn-input-number-font-size: 26rpx;
  --sn-input-number-split-divider-height: 32rpx;
}

.sn-input-number--large {
  --sn-input-number-action-size: 64rpx;
  --sn-input-number-field-width: 88rpx;
  --sn-input-number-height: 64rpx;
  --sn-input-number-font-size: 32rpx;
  --sn-input-number-split-divider-height: 40rpx;
}

/* Fill and glyph color live on each segment rule, NOT on the shared
 * __action rule: the uni-app x CSS transform rewrites descendant overrides
 * (`--primary .sn-input-number__minus { background-color: … }`) into a
 * fallback-less `var(--snx-…)` on the segment rule. A property that exists
 * only on __action therefore renders transparent on App / uni-app x web
 * (white +/- next to a gray field). Declaring the base value per segment is
 * what makes the transform emit `var(--snx-…, <base>)` — and it is also how
 * wot-ui v2 paints `sub` / `add` individually. */
.sn-input-number__action {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--sn-input-number-action-size);
  height: var(--sn-input-number-action-size);
  flex: 0 0 auto;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

.sn-input-number__minus {
  background-color: var(--sn-mp-color-background-soft);
  color: var(--sn-mp-color-text-secondary);
  /* Corner radii ride the border-radius shorthand only: the uni-app x
   * transform emits a fallback for an overridden property solely from the
   * base declaration of that same property, and `circle` / `round` override
   * the shorthand. Longhand bases would leave the shorthand var
   * fallback-less and drop the corners on App / x-web. */
  border-radius: var(--sn-mp-radius-sm) 0 0 var(--sn-mp-radius-sm);
}

.sn-input-number__plus {
  background-color: var(--sn-mp-color-background-soft);
  color: var(--sn-mp-color-text-secondary);
  border-radius: 0 var(--sn-mp-radius-sm) var(--sn-mp-radius-sm) 0;
}

/* Inner divider: the 1px reverse-fill gap (default) / short hairline
 * (outline-split) between segments. Rendered as a real node — uvue drops
 * pseudo-elements. `display: block` is the base value the uni-app x
 * transform needs to emit a fallback for the themes' `display: none`
 * overrides (an undeclared property produces a fallback-less var). */
.sn-input-number__action-divider {
  position: absolute;
  top: 50%;
  width: 2rpx;
  height: 100%;
  display: block;
  transform: translateY(-50%);
  background-color: var(--sn-mp-color-background-elevated);
}

.sn-input-number__minus .sn-input-number__action-divider {
  right: 0;
}

.sn-input-number__plus .sn-input-number__action-divider {
  left: 0;
}

.sn-input-number__inner {
  position: relative;
  display: flex;
  align-items: center;
  /* Grow only when the root itself is stretched (explicit width) — the
   * natural inline-flex width resolves from the field, so nothing changes
   * in the compact default. */
  flex: 1 1 auto;
  box-sizing: border-box;
  height: var(--sn-input-number-height);
  padding: 0 var(--sn-mp-spacing-3);
  background-color: var(--sn-mp-color-background-soft);
}

.sn-input-number__field {
  width: var(--sn-input-number-field-width);
  height: var(--sn-input-number-height);
  box-sizing: border-box;
  border: none;
  background: transparent;
  color: var(--sn-mp-color-text-primary);
  font: inherit;
  font-size: var(--sn-input-number-font-size);
  font-weight: var(--sn-mp-font-weight-medium);
  text-align: center;
  line-height: var(--sn-input-number-height);
}

/* Rolling: keep the field in flow and only blank its paint. `v-show` used to
 * set `display: none`, which collapsed the field's 72rpx slot inside
 * `__inner` for the roll's 320ms — the inline-flex root shrank (buttons moved
 * inward) and snapped back when the layer unmounted. */
.sn-input-number__field--rolling {
  opacity: 0;
}

/* ── Roll animation (additive `animation`) ──────────────────────────────── */

/* Viewport covers the field segment while a roll plays; the track is a
 * two-slot column (one slot per value) stepped by exactly the field height. */
.sn-input-number__roll {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  overflow: hidden;
}

.sn-input-number__roll-track {
  display: flex;
  flex-direction: column;
  width: 100%;
  animation: sn-input-number-roll-up 320ms ease forwards;
}

/* Roll-down starts from the second slot (translateY(-50%) of the two-slot
 * track shows `from`) and lands on the first slot; the up direction is the
 * mirror. Percentages keep the step one slot tall across every size preset. */
.sn-input-number__roll-track--down {
  animation-name: sn-input-number-roll-down;
}

@keyframes sn-input-number-roll-up {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-50%);
  }
}

@keyframes sn-input-number-roll-down {
  from {
    transform: translateY(-50%);
  }
  to {
    transform: translateY(0);
  }
}

/* Slot typography mirrors `__field` so the rolled digits sit exactly where
 * the input text sat. */
.sn-input-number__roll-text {
  width: 100%;
  height: var(--sn-input-number-height);
  line-height: var(--sn-input-number-height);
  text-align: center;
  font-size: var(--sn-input-number-font-size);
  font-weight: var(--sn-mp-font-weight-medium);
  color: var(--sn-mp-color-text-primary);
}

/* ── Themes ─────────────────────────────────────────────────────────────── */

/* outline: one continuous hairline box around the three segments. */
.sn-input-number--outline .sn-input-number__action {
  border: 2rpx solid var(--sn-mp-color-border-default);
}

.sn-input-number--outline .sn-input-number__inner {
  border-top: 2rpx solid var(--sn-mp-color-border-default);
  border-bottom: 2rpx solid var(--sn-mp-color-border-default);
}

.sn-input-number--outline .sn-input-number__action-divider {
  display: none;
}

/* The two actions carry the full outer border; their facing sides would draw
 * an internal vertical hairline through the continuous box (the divider nodes
 * are already hidden in this theme). */
.sn-input-number--outline .sn-input-number__minus {
  border-right: none;
}

.sn-input-number--outline .sn-input-number__plus {
  border-left: none;
}

/* outline-split: short hairline dividers, no outer box. */
.sn-input-number--outline-split .sn-input-number__action-divider {
  height: var(--sn-input-number-split-divider-height);
  background-color: var(--sn-mp-color-border-default);
}

/* primary: outlined minus + filled plus. */
.sn-input-number--primary .sn-input-number__action-divider {
  display: none;
}

.sn-input-number--primary .sn-input-number__minus {
  background-color: transparent;
  border: 2rpx solid currentColor;
  color: var(--sn-mp-color-action-primary);
}

.sn-input-number--primary .sn-input-number__plus {
  background-color: var(--sn-mp-color-action-primary);
  color: var(--sn-mp-color-text-on-primary);
}

/* circle (AUI additive): a gray pill track with white circular buttons at
 * both ends — the field sits directly on the track, no dividers. */
.sn-input-number--circle {
  background-color: var(--sn-mp-color-background-soft);
  border-radius: var(--sn-mp-radius-full);
}

.sn-input-number--circle .sn-input-number__minus,
.sn-input-number--circle .sn-input-number__plus {
  background-color: var(--sn-mp-color-background-elevated);
  border-radius: var(--sn-mp-radius-full);
}
.sn-input-number--circle .sn-input-number__inner {
  background-color: transparent;
}

.sn-input-number--circle .sn-input-number__action-divider {
  display: none;
}

/* ── Disabled ───────────────────────────────────────────────────────────── */

.sn-input-number__action--disabled {
  color: var(--sn-mp-color-text-disabled);
}

/* Primary keeps its hue and dims instead (wot-ui `disabled-opacity`). */
.sn-input-number--primary .sn-input-number__action--disabled {
  opacity: 0.4;
}

/* ── Round ──────────────────────────────────────────────────────────────── */

.sn-input-number--round .sn-input-number__minus {
  border-radius: var(--sn-mp-radius-full) 0 0 var(--sn-mp-radius-full);
}

.sn-input-number--round .sn-input-number__plus {
  border-radius: 0 var(--sn-mp-radius-full) var(--sn-mp-radius-full) 0;
}

/* ── Doodle skin ────────────────────────────────────────────────────────── */

/* Hand-drawn outline instead of the flat fill. Backgrounds are restated per
 * segment (same uni-app x fallback rule as the base fills above). */
.snui-skin-doodle .sn-input-number__action,
.snui-skin-doodle .sn-input-number__inner {
  border-top: 4rpx solid var(--sn-mp-color-text-primary);
  border-bottom: 4rpx solid var(--sn-mp-color-text-primary);
}

.snui-skin-doodle .sn-input-number__minus,
.snui-skin-doodle .sn-input-number__plus,
.snui-skin-doodle .sn-input-number__inner {
  background-color: var(--sn-mp-color-background-elevated);
}

.snui-skin-doodle .sn-input-number__minus {
  border-left: 4rpx solid var(--sn-mp-color-text-primary);
}

.snui-skin-doodle .sn-input-number__plus {
  border-right: 4rpx solid var(--sn-mp-color-text-primary);
}

.snui-skin-doodle .sn-input-number__action-divider {
  background-color: var(--sn-mp-color-text-primary);
}
</style>
