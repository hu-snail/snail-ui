<script setup lang="ts">
/**
 * sn-radio (uni-end) — radio option for mobile / miniprogram.
 *
 * Reference library: wot-ui `wd-radio`
 *   (https://wot-ui.cn/component/radio.html)
 * Per AGENTS.md §112, the prop surface below mirrors wd-radio 1:1.
 * Anything new added here MUST also be added to the reference list in
 * AGENTS.md §112.
 *
 * File path follows uni-app easycon convention:
 *   components/sn-radio/sn-radio.vue
 * → auto-registered as `<sn-radio>` in any .vue that uses it.
 *
 * `sn-radio` is only meaningful inside `sn-radio-group`: `value` is the
 * identity, and the group owns the single selected value. Every prop that
 * wd-radio documents as "继承自 wd-radio-group" is declared as
 * `| undefined` here so "not set" stays distinguishable from an explicit
 * `false` / default.
 *
 * Per AGENTS.md §32 this component handles rendering + interaction only.
 *
 * Not responsible for:
 *   - 组选中值 / allowUncheck 编排 — 用 sn-radio-group
 *   - 校验信息展示 — 用 sn-form-item
 */

import { computed, inject, markRaw, useSlots } from 'vue';
import SnIcon from '../sn-icon/sn-icon.vue';
import { Check as CheckIcon } from '../sn-icon/sn-icon-set';
import {
  SN_RADIO_GROUP_KEY,
  type SnChoiceCheckedStyle,
  type SnChoiceIndicatorPlacement,
  type SnChoiceLabelPlacement,
  type SnChoiceMarkerShape,
  type SnChoiceTickStyle,
  type SnChoiceVariant,
  type SnRadioDirection,
  type SnRadioGroupContext,
  type SnRadioPlacement,
  type SnRadioType,
  type SnRadioValue,
} from './sn-radio-types';

defineOptions({ name: 'SnRadio' });

const props = withDefaults(
  defineProps<{
    /* ── wot-ui `wd-radio` 1:1 surface ───────────────────────────────────── */

    /** This option's value — matched against the group's `v-model`. */
    value?: SnRadioValue;
    /** Shape preset. Inherits from the group when not set. */
    type?: SnRadioType | undefined;
    /** Checked color. Inherits from the group when not set. */
    checkedColor?: string | undefined;
    /** Unchecked color. Inherits from the group when not set. */
    uncheckedColor?: string | undefined;
    /** Disables this option. Inherits from the group when not set. */
    disabled?: boolean | undefined;
    /** Read-only. Inherits from the group when not set. */
    readonly?: boolean | undefined;
    /** Marker position. Inherits from the group when not set. */
    placement?: SnRadioPlacement | undefined;
    /** Layout direction (only meaningful inside a group). */
    direction?: SnRadioDirection | undefined;
    /* ── AUI additive surface (not part of wd-radio) ─────────────────────── */

    /**
     * Layout variant: `default` inline marker + label, `card` selectable card
     * (custom content via the `card` slot), `icon` square icon tile.
     * Inherits from the group when not set.
     */
    variant?: SnChoiceVariant | undefined;
    /**
     * Where the marker sits. `leading` / `trailing` inline, `top-left` /
     * `top-right` / `bottom-right` corner tick, `none` hides it. Falls back to
     * the legacy `placement` prop, then to a variant-derived default.
     */
    indicatorPlacement?: SnChoiceIndicatorPlacement | undefined;
    /** Which checked paint to apply: themed border, soft fill, or both. */
    checkedStyle?: SnChoiceCheckedStyle | undefined;
    /** Label side (AUI additive): label-first pushes the marker to the far end. */
    labelPlacement?: SnChoiceLabelPlacement | undefined;
    /** Inline marker shape (AUI additive): ring vs inverted fill. */
    markerShape?: SnChoiceMarkerShape | undefined;
    /**
     * Corner fold shape (AUI additive): `sharp` keeps the straight-edged
     * triangle, `rounded` rounds the fold's inner corner like a turned page.
     * Inherits from the group when not set.
     */
    tickStyle?: SnChoiceTickStyle | undefined;
    /** Class on the label text node. */
    customLabelClass?: string;
    /** Class on the root node. */
    customClass?: string;
    /** Inline style on the root node. */
    customStyle?: string;
  }>(),
  {
    value: '',
    type: undefined,
    checkedColor: undefined,
    uncheckedColor: undefined,
    disabled: undefined,
    readonly: undefined,
    placement: undefined,
    direction: undefined,
    variant: undefined,
    indicatorPlacement: undefined,
    checkedStyle: undefined,
    labelPlacement: undefined,
    markerShape: undefined,
    tickStyle: undefined,
    customLabelClass: '',
    customClass: '',
    customStyle: '',
  },
);

const emit = defineEmits<{
  /** Selection changed — payload is this option's `value`. */
  (e: 'change', value: SnRadioValue): void;
}>();

const group = inject<SnRadioGroupContext | null>(SN_RADIO_GROUP_KEY, null);

const slots = useSlots();

/** Whether this option is the group's current selection. */
const isChecked = computed<boolean>(() => group?.isChecked(props.value) ?? false);

/** Effective prop resolution — own value wins, then the group, then default. */
function resolve<T>(own: T | undefined, fromGroup: T | undefined, fallback: T): T {
  return own !== undefined ? own : fromGroup !== undefined ? fromGroup : fallback;
}

const effectiveType = computed<SnRadioType>(() =>
  resolve(props.type, group?.groupType.value, 'circle'),
);
const effectivePlacement = computed<SnRadioPlacement>(() =>
  resolve(props.placement, group?.groupPlacement.value, 'left'),
);
const effectiveDirection = computed<SnRadioDirection>(() =>
  resolve(props.direction, group?.groupDirection.value, 'vertical'),
);
const effectiveCheckedColor = computed<string>(() =>
  resolve(props.checkedColor, group?.groupCheckedColor.value, ''),
);
const effectiveUncheckedColor = computed<string>(() =>
  resolve(props.uncheckedColor, group?.groupUncheckedColor.value, ''),
);
const isDisabled = computed<boolean>(() =>
  resolve(props.disabled, group?.groupDisabled.value, false),
);
const isReadonly = computed<boolean>(() =>
  resolve(props.readonly, group?.groupReadonly.value, false),
);
const isBlocked = computed(() => isDisabled.value || isReadonly.value);

/* ── AUI additive: variant / indicator placement / checked paint ─────────── */

/** Effective variant — own prop wins, then the group, then `default`. */
const effectiveVariant = computed<SnChoiceVariant>(() =>
  resolve(props.variant, group?.groupVariant.value, 'default'),
);

/**
 * Effective indicator placement. Own prop wins, then the group, then the
 * legacy `placement` (`left`/`right` → leading/trailing) for the default
 * variant, and a corner tick for card / icon tiles.
 */
const effectiveIndicatorPlacement = computed<SnChoiceIndicatorPlacement>(() => {
  const explicit = props.indicatorPlacement ?? group?.groupIndicatorPlacement.value;
  if (explicit !== undefined) return explicit;
  if (effectiveVariant.value === 'default') {
    return effectivePlacement.value === 'right' ? 'trailing' : 'leading';
  }
  return 'top-right';
});

/** Effective checked paint — card / icon tiles default to border + fill. */
const effectiveCheckedStyle = computed<SnChoiceCheckedStyle>(() => {
  const explicit = props.checkedStyle ?? group?.groupCheckedStyle.value;
  if (explicit !== undefined) return explicit;
  return effectiveVariant.value === 'default' ? 'default' : 'border-fill';
});

/** Corner tick (absolute) vs inline marker. */
const isCornerIndicator = computed(
  () =>
    effectiveIndicatorPlacement.value === 'top-left' ||
    effectiveIndicatorPlacement.value === 'top-right' ||
    effectiveIndicatorPlacement.value === 'bottom-right',
);

/** Effective label side — label-first pushes the marker to the far end. */
const effectiveLabelPlacement = computed<SnChoiceLabelPlacement>(() =>
  resolve(props.labelPlacement, group?.groupLabelPlacement.value, 'marker-first'),
);

/** Effective inline marker shape (ring vs inverted fill). */
const effectiveMarkerShape = computed<SnChoiceMarkerShape>(() =>
  resolve(props.markerShape, group?.groupMarkerShape.value, 'base'),
);

/** Effective corner fold shape — own prop wins, then the group, then sharp. */
const effectiveTickStyle = computed<SnChoiceTickStyle>(() =>
  resolve(props.tickStyle, group?.groupTickStyle.value, 'sharp'),
);

/** Whether the corner fold renders — checked, a corner/chip fold, and not `none`. */
const showFold = computed(
  () =>
    isChecked.value &&
    effectiveTickStyle.value !== 'none' &&
    (isCornerIndicator.value || isChipShape.value),
);

/** Card copy reserves the fold's corner on the BASE state (checked or not),
 * so the label never re-wraps when the fold appears on check. */
const cardFoldClearClass = computed<string | undefined>(() => {
  if (!isCornerIndicator.value || effectiveTickStyle.value === 'none') return undefined;
  return effectiveIndicatorPlacement.value === 'top-left'
    ? 'sn-radio__card--clear-left'
    : 'sn-radio__card--clear-right';
});

/** Whether the whole-row chip shape hides the inline marker entirely. */
const isChipShape = computed(() => effectiveType.value === 'button');

/** Whether the inline marker renders at all — chip hides it, `#icon` slot replaces it. */
const showInlineMarker = computed(
  () =>
    !slots.icon &&
    !isChipShape.value &&
    (effectiveIndicatorPlacement.value === 'leading' ||
      effectiveIndicatorPlacement.value === 'trailing'),
);

/** Check-glyph marker: explicit `check`, or card + trailing (right-centred check). */
const isCheckMarker = computed(
  () =>
    effectiveMarkerShape.value === 'check' ||
    (effectiveMarkerShape.value !== 'inverted' &&
      effectiveVariant.value === 'card' &&
      effectiveIndicatorPlacement.value === 'trailing'),
);

/** Tick glyph for the `button` / check marker shapes (never emoji, §113). */
const checkIcon = markRaw(CheckIcon);

/** Check-glyph stroke — the bold tick reads better inside a small plate. */
const CHECK_STROKE_WIDTH = 2.5;

/** Plate glyph size in rpx (SnIcon resolves unitless strings via rpx design width). */
const CHECK_GLYPH_SIZE = '20rpx';

/** Corner-fold glyph size — CSS centres it on the fold's visible-area centroid. */
const TICK_GLYPH_SIZE = '20rpx';

/**
 * Colour overrides arrive as user-supplied CSS colors (like wot-ui's
 * `checked-color`), applied inline on top of the token defaults.
 */
const markerStyle = computed(() => {
  if (isChecked.value) {
    return effectiveCheckedColor.value
      ? { borderColor: effectiveCheckedColor.value, backgroundColor: effectiveCheckedColor.value }
      : undefined;
  }
  return effectiveUncheckedColor.value ? { borderColor: effectiveUncheckedColor.value } : undefined;
});

function onSelect(): void {
  if (isBlocked.value) return;
  group?.select(props.value);
  emit('change', props.value);
}

const classList = computed(() => [
  'sn-radio',
  `sn-radio--${effectiveType.value}`,
  `sn-radio--placement-${effectivePlacement.value}`,
  `sn-radio--variant-${effectiveVariant.value}`,
  `sn-radio--indicator-${effectiveIndicatorPlacement.value}`,
  `sn-radio--label-${effectiveLabelPlacement.value}`,
  `sn-radio--marker-${effectiveMarkerShape.value}`,
  `sn-radio--tick-${effectiveTickStyle.value}`,
  {
    'sn-radio--checked': isChecked.value,
    'sn-radio--disabled': isDisabled.value,
    'sn-radio--readonly': isReadonly.value,
    'sn-radio--horizontal': effectiveDirection.value === 'horizontal',
    'sn-radio--checked-border':
      isChecked.value &&
      (effectiveCheckedStyle.value === 'border' || effectiveCheckedStyle.value === 'border-fill'),
    'sn-radio--checked-fill':
      isChecked.value &&
      (effectiveCheckedStyle.value === 'fill' || effectiveCheckedStyle.value === 'border-fill'),
  },
  props.customClass,
]);

const wrapperStyle = computed(() => props.customStyle || undefined);
</script>

<template>
  <view
    :class="classList"
    :style="wrapperStyle"
    :data-snui-component="'radio'"
    :data-type="effectiveType"
    role="radio"
    :aria-checked="isChecked ? 'true' : 'false'"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-readonly="isReadonly ? 'true' : undefined"
    :tabindex="isBlocked ? -1 : 0"
    @tap="onSelect"
  >
    <view class="sn-radio__main">
      <view
        v-if="showInlineMarker && effectiveIndicatorPlacement === 'leading'"
        class="sn-radio__marker"
        :class="{
          /* Filled-plate marker — lets the doodle skin override the checked
           * colors with a 2-level rule (§116.2: a 3-level
           * `.skin .radio--checked .marker` selector is unrepresentable on
           * App). */
          'sn-radio__marker--checked': isChecked,
        }"
        :style="markerStyle"
        aria-hidden="true"
      >
        <view
          v-if="isChecked"
          class="sn-radio__dot"
          :class="{ 'sn-radio__dot--check': isCheckMarker }"
        >
          <SnIcon
            v-if="effectiveType === 'button' || isCheckMarker"
            :icon="checkIcon"
            :size="CHECK_GLYPH_SIZE"
            :stroke-width="CHECK_STROKE_WIDTH"
          />
        </view>
      </view>

      <!-- Card body: custom content wins; otherwise the historical label row. -->
      <view v-if="effectiveVariant === 'card'" class="sn-radio__card" :class="cardFoldClearClass">
        <slot name="card" :checked="isChecked" :disabled="isDisabled">
          <text :class="['sn-radio__label', customLabelClass]"><slot /></text>
        </slot>
      </view>
      <view v-else class="sn-radio__label-wrap">
        <text :class="['sn-radio__label', customLabelClass]"><slot /></text>
        <slot name="icon" :is-checked="isChecked" />
      </view>

      <view
        v-if="showInlineMarker && effectiveIndicatorPlacement === 'trailing'"
        class="sn-radio__marker"
        :class="{ 'sn-radio__marker--checked': isChecked }"
        :style="markerStyle"
        aria-hidden="true"
      >
        <view
          v-if="isChecked"
          class="sn-radio__dot"
          :class="{ 'sn-radio__dot--check': isCheckMarker }"
        >
          <SnIcon
            v-if="effectiveType === 'button' || isCheckMarker"
            :icon="checkIcon"
            :size="CHECK_GLYPH_SIZE"
            :stroke-width="CHECK_STROKE_WIDTH"
          />
        </view>
      </view>

      <!-- Corner fold: card corners and the checked chip. The chip fold sits
       * top-right for `sharp`, top-left with a full arc for `rounded`; `none`
       * skips the fold entirely (plain themed selection).
       * Stays inside `__main`: uni-app x gives every view position: relative
       * + overflow: hidden by default, so the fold anchors to (and is clipped
       * by) the main box — which sits inside the chip/card padding. The
       * padding-cancelling offsets in the CSS (chip: top/right, card: margin)
       * bring the fold back onto the corner on both runtimes; `__main`
       * declares overflow: visible so the offset overshoot is never clipped
       * away — the ROOT (overflow: hidden) is the only clipper. -->
      <view
        v-if="showFold"
        class="sn-radio__tick"
        :class="[
          isCornerIndicator
            ? `sn-radio__tick--${effectiveIndicatorPlacement}`
            : isChipShape && effectiveTickStyle === 'rounded'
              ? 'sn-radio__tick--top-left'
              : 'sn-radio__tick--top-right',
          {
            'sn-radio__tick--chip': isChipShape,
            'sn-radio__tick--rounded': effectiveTickStyle === 'rounded',
          },
        ]"
        aria-hidden="true"
      >
        <SnIcon
          :icon="checkIcon"
          :size="TICK_GLYPH_SIZE"
          :stroke-width="CHECK_STROKE_WIDTH"
        />
      </view>
    </view>
  </view>
</template>

<style scoped>
/**
 * Geometry in rpx. Colors come exclusively from `--sn-mp-*` tokens; the
 * `checked-color` / `unchecked-color` props are inline overrides applied by
 * `markerStyle` (the escape hatch wd-radio documents).
 */
.sn-radio {
  display: inline-flex;
  flex-direction: row;
  align-items: flex-start;
  font-family: inherit;
  color: var(--sn-mp-color-text-primary);
  cursor: pointer;
  box-sizing: border-box;
}

/* `__main` is the fold's containing block on uni-app x (every view defaults
 * to position: relative there) and its default clip would eat the fold's
 * padding-cancelling offsets (see the chip/card fold rules below). Declare
 * it visible — the chip/card root stays the single clipper on both runtimes. */
.sn-radio__main {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--sn-mp-spacing-2);
  min-width: 0;
  overflow: visible;
}

/* Marker ring — shared box for every `type`. */
.sn-radio__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid var(--sn-mp-color-control-unchecked);
  border-radius: 50%;
  background-color: var(--sn-mp-color-background-surface);
  box-sizing: border-box;
  transition:
    border-color 0.18s ease-out,
    background-color 0.18s ease-out;
}

/* Inner dot — the "filled" half of a checked circle; pops in on check. */
.sn-radio__dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background-color: var(--sn-mp-color-control-knob);
  color: var(--sn-mp-color-action-primary);
  line-height: 1;
  animation: sn-radio-dot-pop 0.2s ease-out;
}

@keyframes sn-radio-dot-pop {
  from {
    transform: scale(0);
  }
  to {
    transform: scale(1);
  }
}

/* Checked plate — lives on the marker's own modifier class so the doodle
 * skin override below stays a 2-level rule (§116.2 — App cannot express a
 * 3-level descendant selector). */
.sn-radio__marker--checked {
  border-color: var(--sn-mp-color-action-primary);
  background-color: var(--sn-mp-color-action-primary);
}

/* `dot` — same ring, smaller box. */
.sn-radio--dot .sn-radio__marker {
  width: 32rpx;
  height: 32rpx;
}
.sn-radio--dot .sn-radio__dot {
  width: 16rpx;
  height: 16rpx;
}
/* `square` — right-angled ring with a square dot. */
.sn-radio--square .sn-radio__marker {
  border-radius: var(--sn-mp-radius-xs);
}
.sn-radio--square .sn-radio__dot {
  border-radius: var(--sn-mp-radius-xs);
}
/* `button` — the whole row becomes a chip; no inner marker, the paint carries
 * the state (label turns themed while checked, mirroring wd-radio). The
 * checked chip clips the corner fold, so overflow stays hidden. */
.sn-radio--button {
  position: relative;
  padding: 10rpx 30rpx;
  border: 2rpx solid var(--sn-mp-color-control-unchecked);
  border-radius: var(--sn-mp-radius-md);
  background-color: var(--sn-mp-color-background-surface);
  overflow: hidden;
  transition:
    background-color 0.18s ease-out,
    border-color 0.18s ease-out;
}
/* Button chip when checked — themed border + label text on the white fill
 * (wd-radio checked chip parity: white surface, themed border/text). */
.sn-radio--button.sn-radio--checked {
  border-color: var(--sn-mp-color-action-primary);
  background-color: var(--sn-mp-color-background-surface);
}
.sn-radio--button.sn-radio--checked .sn-radio__label {
  color: var(--sn-mp-color-action-primary);
}
/* The rounded fold sits top-left and eats into the chip, so rounded chips
 * reserve room for it on the BASE state — padding on the checked modifier
 * alone would make the chip grow when selected. */
.sn-radio--tick-rounded.sn-radio--button {
  padding-left: 56rpx;
}

.sn-radio__label-wrap {
  display: inline-flex;
  align-items: center;
  gap: var(--sn-mp-spacing-1);
  min-width: 0;
}

.sn-radio__label {
  font-size: var(--sn-mp-font-size-md);
  line-height: var(--sn-mp-font-line-height-normal);
  color: var(--sn-mp-color-text-primary);
  overflow-wrap: break-word;
}

/* ── AUI additive: card / icon variants + checked paint + corner tick ────── */

/* Card: the whole option becomes a selectable surface. */
.sn-radio--variant-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  overflow: hidden;
  box-sizing: border-box;
  min-width: 0;
  padding: var(--sn-mp-spacing-3) var(--sn-mp-spacing-4);
  border: 2rpx solid var(--sn-mp-color-border-subtle);
  border-radius: var(--sn-mp-radius-md);
  background-color: var(--sn-mp-color-background-surface);
  transition:
    border-color 0.18s ease-out,
    background-color 0.18s ease-out;
}

.sn-radio--variant-card .sn-radio__main {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--sn-mp-spacing-1);
}

/* Card + inline marker (left / right): the card becomes a row so the marker
 * sits vertically centred beside the copy instead of above it. */
.sn-radio--variant-card.sn-radio--indicator-leading,
.sn-radio--variant-card.sn-radio--indicator-trailing {
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.sn-radio--variant-card.sn-radio--indicator-leading .sn-radio__card,
.sn-radio--variant-card.sn-radio--indicator-trailing .sn-radio__card {
  flex: 1 1 auto;
  min-width: 0;
}

.sn-radio--variant-card .sn-radio__card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4rpx;
  white-space: normal;
  word-break: break-word;
}

/* Reserve the fold's corner for the copy (bound on the base state, so the
 * text never re-wraps when the fold appears on check). */
.sn-radio__card--clear-right {
  padding-right: 48rpx;
}
.sn-radio__card--clear-left {
  padding-left: 48rpx;
}

.sn-radio--variant-card .sn-radio__label {
  display: block;
  min-width: 0;
  white-space: normal;
}

/* Checked paint switches (only applied while checked). */
.sn-radio--checked-border.sn-radio--variant-card {
  border-color: var(--sn-mp-color-action-primary);
}

.sn-radio--checked-fill.sn-radio--variant-card {
  background-color: var(--sn-mp-color-action-primary-soft);
}

/* Corner fold. Two shapes, both aligned per corner:
 *   - `sharp`   — the straight-edged clip-path triangle (historical, default)
 *   - `rounded` — a flag whose INWARD corner carries a radius (turned page)
 * No clip-path on `rounded`, so its glyph is never cut. The glyph is CENTRED
 * on the fold's visible-area centroid (the reference look): per-corner rules
 * only pin the box; the shape rules below carry the centring paddings. */
.sn-radio__tick {
  position: absolute;
  display: flex;
  width: 40rpx;
  height: 40rpx;
  background-color: var(--sn-mp-color-action-primary);
  color: var(--sn-mp-color-text-on-primary);
  pointer-events: none;
}

/* Per-corner anchoring — the box pins to its corner, flex flows toward the
 * outer tip so the shape paddings land the glyph on the centroid. */
.sn-radio__tick--top-right {
  top: 0;
  right: 0;
  align-items: flex-start;
  justify-content: flex-end;
}

.sn-radio__tick--top-left {
  top: 0;
  left: 0;
  align-items: flex-start;
  justify-content: flex-start;
}

.sn-radio__tick--bottom-right {
  right: 0;
  bottom: 0;
  align-items: flex-end;
  justify-content: flex-end;
}

/* `sharp` — the straight-edged triangle (historical look, default). The 20rpx
 * glyph centres on the triangle centroid (40/3 ≈ 13rpx from each straight
 * edge → 3rpx padding); the check ink keeps ~4rpx of air from the diagonal. */
.sn-radio--tick-sharp .sn-radio__tick--top-right {
  clip-path: polygon(100% 0, 100% 100%, 0 0);
  padding: 3rpx 3rpx 0 0;
}
.sn-radio--tick-sharp .sn-radio__tick--top-left {
  clip-path: polygon(0 0, 100% 0, 0 100%);
  padding: 3rpx 0 0 3rpx;
}
.sn-radio--tick-sharp .sn-radio__tick--bottom-right {
  clip-path: polygon(100% 100%, 100% 0, 0 100%);
  padding: 0 3rpx 3rpx 0;
}

/* `rounded` — a quarter-DISC flag: the inward radius equals the box size, so
 * the arc sweeps across the whole fold like a turned page (no clip-path, and
 * the inward curve pulls the straight edges away from the label). Sized
 * between the historical 40rpx triangle and the first shrink pass (36rpx
 * disc, reference proportions): the 20rpx glyph centres on the disc centroid
 * (4r/3π ≈ 15.3rpx from each straight edge → 5rpx padding). */
.sn-radio__tick--rounded {
  width: 36rpx;
  height: 36rpx;
}
.sn-radio--tick-rounded .sn-radio__tick--top-right {
  border-bottom-left-radius: 36rpx;
  padding: 5rpx 5rpx 0 0;
}
.sn-radio--tick-rounded .sn-radio__tick--top-left {
  border-bottom-right-radius: 36rpx;
  padding: 5rpx 0 0 5rpx;
}
.sn-radio--tick-rounded .sn-radio__tick--bottom-right {
  border-top-left-radius: 36rpx;
  padding: 0 5rpx 5rpx 0;
}

/* Chip fold — the checked `button` chip carries the same corner check. The
 * chip's own corner radius would clip the triangle's tip (overflow hidden),
 * so while a sharp fold is shown the checked chip squares that corner off —
 * the fold then fills the true right angle and the shared shape padding
 * centres the check. `rounded` keeps the chip's rounding on the fold's outer
 * corner via the top-left radius below.
 *
 * Corner offsets: on uni-app x the fold anchors to `__main` (every view
 * defaults to position: relative), i.e. inside the chip's padding; on web
 * it anchors to the chip's padding box. One set of offsets cancels
 * padding + border for both: on web the overshoot is clipped back by the
 * chip's overflow: hidden (padding-box clip) so the visible fold is
 * unchanged; on uvue the fold lands on the border-box corner. */
.sn-radio--tick-sharp.sn-radio--button.sn-radio--checked {
  border-top-right-radius: 0;
}
.sn-radio__tick--chip.sn-radio__tick--top-right {
  top: -12rpx;
  right: -32rpx;
}
.sn-radio__tick--chip.sn-radio__tick--top-left {
  /* Zero the top-right radius: adjacent radii on the right edge (12 + 40 >
   * 40 box) would get scaled down by the browser and the disc would shrink
   * into a rounded square. */
  border-top-right-radius: 0;
  border-top-left-radius: var(--sn-mp-radius-md);
  top: -12rpx;
  left: -58rpx;
}

/* Card corner folds — same compensation for the card padding (16rpx
 * top/bottom, 24rpx left/right, + 2rpx border). Negative MARGINS rather
 * than top/right overrides: the uni-x transform var-injects
 * descendant-selector rules into the shared per-corner class, where a
 * literal `top`/`right` already exists — margin has no literal to clash
 * with, so the rule survives the conversion. */
.sn-radio--variant-card .sn-radio__tick--top-right {
  margin-top: -18rpx;
  margin-right: -26rpx;
}
.sn-radio--variant-card .sn-radio__tick--top-left {
  margin-top: -18rpx;
  margin-left: -26rpx;
}
.sn-radio--variant-card .sn-radio__tick--bottom-right {
  margin-bottom: -18rpx;
  margin-right: -26rpx;
}

.sn-radio--disabled.sn-radio--variant-card,
.sn-radio--disabled,
.sn-radio--readonly {
  cursor: not-allowed;
}
.sn-radio--disabled .sn-radio__label {
  color: var(--sn-mp-color-text-disabled);
}
.sn-radio--disabled .sn-radio__marker {
  border-color: var(--sn-mp-color-text-disabled);
  background-color: var(--sn-mp-color-background-subtle);
}
.sn-radio--disabled.sn-radio--checked .sn-radio__marker {
  background-color: var(--sn-mp-color-text-disabled);
  border-color: var(--sn-mp-color-text-disabled);
}

/* Doodle skin — hand-drawn ring. */
.snui-skin-doodle .sn-radio__marker {
  border-width: 4rpx;
  border-color: var(--sn-mp-color-text-primary);
  box-shadow: 2rpx 2rpx 0 var(--sn-mp-color-text-primary);
}
.snui-skin-doodle .sn-radio__marker--checked {
  background-color: var(--sn-mp-color-text-primary);
  border-color: var(--sn-mp-color-text-primary);
}
.snui-skin-doodle .sn-radio__label {
  font-weight: 600;
}

/* ── AUI additive: label-first + inverted marker ─────────────────────────── */

/* label-first: keep DOM order (a11y unchanged), only re-order flex children. */
.sn-radio--label-label-first {
  display: flex;
  width: 100%;
}
.sn-radio--label-label-first .sn-radio__main {
  flex-direction: row-reverse;
  justify-content: space-between;
  width: 100%;
}
.sn-radio--label-label-first .sn-radio__label,
.sn-radio--label-label-first .sn-radio__card {
  display: block;
  flex: 1 1 auto;
  min-width: 0;
  white-space: normal;
  text-align: left;
}

/* inverted: whole plate in theme colour, inner dot punched in surface colour.
 * uni circle marker already fills on check, so inverted only needs to keep
 * the label in theme colour and guarantee the inner dot contrast. */
.sn-radio--marker-inverted.sn-radio--checked .sn-radio__label {
  color: var(--sn-mp-color-action-primary);
}
.sn-radio--marker-inverted.sn-radio--checked .sn-radio__dot {
  background-color: var(--sn-mp-color-background-surface);
}
.sn-radio--marker-inverted.sn-radio--checked .sn-radio__marker {
  border-color: var(--sn-mp-color-action-primary);
  background-color: var(--sn-mp-color-action-primary);
}

/* check: the checked plate carries a check glyph instead of the knob dot —
 * same look as the web `markerShape="check"` and the card trailing layout.
 * The plate itself is already filled by `.sn-radio__marker--checked`. */
.sn-radio__dot--check {
  width: 100%;
  height: 100%;
  background-color: transparent;
  color: var(--sn-mp-color-control-knob);
}
</style>
