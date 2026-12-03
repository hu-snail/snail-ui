<script setup lang="ts">
/**
 * sn-checkbox (uni-end) — checkbox option for mobile / miniprogram.
 *
 * Reference library: wot-ui `wd-checkbox`
 *   (https://wot-ui.cn/component/checkbox.html)
 * Per AGENTS.md §112, the prop surface below mirrors wd-checkbox 1:1.
 * Anything new added here MUST also be added to the reference list in
 * AGENTS.md §112.
 *
 * File path follows uni-app easycom convention:
 *   components/sn-checkbox/sn-checkbox.vue
 * → auto-registered as `<sn-checkbox>` in any .vue that uses it.
 *
 * Two modes, exactly like wd-checkbox:
 *   1. Standalone — `v-model` holds a `string | number | boolean`, compared
 *      against `trueValue` / `falseValue`.
 *   2. Inside `sn-checkbox-group` — `name` is the identity; the selection
 *      array lives on the group and every `undefined` prop inherits from it
 *      ("继承自 CheckboxGroup" in the wd-checkbox table).
 *
 * Per AGENTS.md §32 this component handles rendering + interaction only.
 *
 * Not responsible for:
 *   - 多选集合的编排 / min·max 约束 — 用 sn-checkbox-group
 *   - 校验信息展示 — 用 sn-form-item
 */

import { computed, inject, markRaw, onBeforeUnmount, onMounted, useSlots } from 'vue';
import SnIcon from '../sn-icon/sn-icon.vue';
import { Check as CheckIcon, Minus as MinusIcon } from '../sn-icon/sn-icon-set';
import {
  SN_CHECKBOX_GROUP_KEY,
  type SnCheckboxDirection,
  type SnCheckboxGroupContext,
  type SnCheckboxPlacement,
  type SnCheckboxSize,
  type SnCheckboxType,
  type SnCheckboxValue,
  type SnChoiceCheckedStyle,
  type SnChoiceIndicatorPlacement,
  type SnChoiceLabelPlacement,
  type SnChoiceMarkerShape,
  type SnChoiceTickStyle,
  type SnChoiceVariant,
} from './sn-checkbox-types';

defineOptions({ name: 'SnCheckbox' });

const props = withDefaults(
  defineProps<{
    /* ── wot-ui `wd-checkbox` 1:1 surface ───────────────────────────────── */

    /** Bound value when used standalone. Ignored inside a group. */
    modelValue?: SnCheckboxValue;
    /** Identity inside `sn-checkbox-group` (also the standalone value). */
    name?: SnCheckboxValue;
    /** Shape preset. Inherits from the group when not set. */
    type?: SnCheckboxType | undefined;
    /** Checked color. Inherits from the group when not set. */
    checkedColor?: string | undefined;
    /** Unchecked color. Inherits from the group when not set. */
    uncheckedColor?: string | undefined;
    /** Disables this option. Inherits from the group when not set. */
    disabled?: boolean | undefined;
    /** Read-only. Inherits from the group when not set. */
    readonly?: boolean | undefined;
    /** Half-checked state (highest visual priority, wd-checkbox parity). */
    indeterminate?: boolean;
    /** Value emitted when checked (standalone mode). */
    trueValue?: SnCheckboxValue;
    /** Value emitted when unchecked (standalone mode). */
    falseValue?: SnCheckboxValue;
    /** Size preset. Inherits from the group when not set. */
    size?: SnCheckboxSize;
    /** Tick position. Inherits from the group when not set. */
    placement?: SnCheckboxPlacement | undefined;
    /** Layout direction (only meaningful inside a group). */
    direction?: SnCheckboxDirection | undefined;
    /** Max width of the label text (CSS length). */
    maxWidth?: string;
    /* ── AUI additive surface (not part of wd-checkbox) ──────────────────── */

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
    modelValue: false,
    name: '',
    type: undefined,
    checkedColor: undefined,
    uncheckedColor: undefined,
    disabled: undefined,
    readonly: undefined,
    indeterminate: false,
    trueValue: true,
    falseValue: false,
    size: undefined,
    placement: undefined,
    direction: undefined,
    maxWidth: '',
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
  /** Standalone: the bound value changed. */
  (e: 'update:modelValue', value: SnCheckboxValue): void;
  /** Value changed — payload carries the new value either way. */
  (e: 'change', value: SnCheckboxValue): void;
}>();

const group = inject<SnCheckboxGroupContext | null>(SN_CHECKBOX_GROUP_KEY, null);

const slots = useSlots();

/** Inside a group the group owns the selection; standalone compares v-model. */
const isChecked = computed<boolean>(() => {
  if (group) return group.isChecked(props.name);
  return props.modelValue === props.trueValue;
});

/** Effective prop resolution — own value wins, then the group, then default. */
function resolve<T>(own: T | undefined, fromGroup: T | undefined, fallback: T): T {
  return own !== undefined ? own : fromGroup !== undefined ? fromGroup : fallback;
}

const effectiveType = computed<SnCheckboxType>(() =>
  resolve(props.type, group?.groupType.value, 'circle'),
);
const effectivePlacement = computed<SnCheckboxPlacement>(() =>
  resolve(props.placement, group?.groupPlacement.value, 'left'),
);
const effectiveSize = computed<SnCheckboxSize>(() =>
  resolve(props.size, group?.groupSize.value, undefined),
);
const effectiveDirection = computed<SnCheckboxDirection>(() =>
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
/** Every blocking state in one place — the tap handler and aria read this. */
const isBlocked = computed(() => isDisabled.value || isReadonly.value);

/** Tick glyphs (never emoji, §113). `markRaw` keeps SnIcon from proxying. */
const checkIcon = markRaw(CheckIcon);
const indeterminateIcon = markRaw(MinusIcon);

/**
 * Colour overrides arrive as user-supplied CSS colors (like wot-ui's
 * `checked-color`), so they are applied inline on top of the token defaults.
 */
const iconStyle = computed(() => {
  const checked = props.indeterminate || isChecked.value;
  if (checked) {
    return effectiveCheckedColor.value
      ? { backgroundColor: effectiveCheckedColor.value, borderColor: effectiveCheckedColor.value }
      : undefined;
  }
  return effectiveUncheckedColor.value ? { borderColor: effectiveUncheckedColor.value } : undefined;
});

function onToggle(): void {
  if (isBlocked.value) return;
  if (group) {
    group.toggle(props.name, !isChecked.value);
    emit('change', props.name);
    return;
  }
  const next = isChecked.value ? props.falseValue : props.trueValue;
  emit('update:modelValue', next);
  emit('change', next);
}

/**
 * Child registry so `sn-checkbox-group.toggleAll()` can enumerate the real
 * options. Registration is symmetric: every mount pairs with an unmount
 * cleanup (§41 — no leaked entries after a list re-render).
 */
onMounted(() => {
  group?.registerChild({ name: props.name, isDisabled: () => isDisabled.value });
});

onBeforeUnmount(() => {
  group?.unregisterChild(props.name);
});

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

/** Whether the whole-row chip shape hides the inline marker entirely. */
const isChipShape = computed(() => effectiveType.value === 'button');

/** Check-glyph stroke — the bold tick reads better inside a small plate. */
const CHECK_STROKE_WIDTH = 2.5;

/** Plate tick size in rpx (SnIcon resolves unitless strings via rpx design width). */
const CHECK_GLYPH_SIZE = '22rpx';

/** Corner-fold glyph size — CSS centres it on the fold's visible-area centroid. */
const TICK_GLYPH_SIZE = '20rpx';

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
    ? 'sn-checkbox__card--clear-left'
    : 'sn-checkbox__card--clear-right';
});

/** Whether the inline marker renders at all — chip hides it, `#icon` slot replaces it. */
const showInlineMarker = computed(
  () =>
    !slots.icon &&
    !isChipShape.value &&
    (effectiveIndicatorPlacement.value === 'leading' ||
      effectiveIndicatorPlacement.value === 'trailing'),
);

const classList = computed(() => [
  'sn-checkbox',
  `sn-checkbox--${effectiveType.value}`,
  `sn-checkbox--placement-${effectivePlacement.value}`,
  `sn-checkbox--variant-${effectiveVariant.value}`,
  `sn-checkbox--indicator-${effectiveIndicatorPlacement.value}`,
  `sn-checkbox--label-${effectiveLabelPlacement.value}`,
  `sn-checkbox--marker-${effectiveMarkerShape.value}`,
  `sn-checkbox--tick-${effectiveTickStyle.value}`,
  {
    'sn-checkbox--checked': isChecked.value,
    'sn-checkbox--indeterminate': props.indeterminate,
    'sn-checkbox--disabled': isDisabled.value,
    'sn-checkbox--readonly': isReadonly.value,
    'sn-checkbox--large': effectiveSize.value === 'large',
    'sn-checkbox--horizontal': effectiveDirection.value === 'horizontal',
    'sn-checkbox--checked-border':
      isChecked.value &&
      (effectiveCheckedStyle.value === 'border' || effectiveCheckedStyle.value === 'border-fill'),
    'sn-checkbox--checked-fill':
      isChecked.value &&
      (effectiveCheckedStyle.value === 'fill' || effectiveCheckedStyle.value === 'border-fill'),
  },
  props.customClass,
]);

const wrapperStyle = computed(() => props.customStyle || undefined);
const labelStyle = computed(() => (props.maxWidth ? { maxWidth: props.maxWidth } : undefined));
</script>

<template>
  <view
    :class="classList"
    :style="wrapperStyle"
    :data-snui-component="'checkbox'"
    :data-type="effectiveType"
    role="checkbox"
    :aria-checked="indeterminate ? 'mixed' : isChecked ? 'true' : 'false'"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-readonly="isReadonly ? 'true' : undefined"
    :tabindex="isBlocked ? -1 : 0"
    @tap="onToggle"
  >
    <view class="sn-checkbox__main">
      <view
        v-if="showInlineMarker && effectiveIndicatorPlacement === 'leading'"
        class="sn-checkbox__icon"
        :class="{
          /* Filled-plate marker — lets the doodle skin override the checked
           * colors with a 2-level rule (§116.2: a 3-level
           * `.skin .checkbox--checked .icon` selector is unrepresentable on
           * App). Indeterminate shares the filled plate, as before. */
          'sn-checkbox__icon--checked': isChecked || props.indeterminate,
        }"
        :style="iconStyle"
        aria-hidden="true"
      >
        <SnIcon
          v-if="indeterminate"
          :icon="indeterminateIcon"
          :size="CHECK_GLYPH_SIZE"
          :stroke-width="CHECK_STROKE_WIDTH"
        />
        <SnIcon
          v-else-if="isChecked"
          :icon="checkIcon"
          :size="CHECK_GLYPH_SIZE"
          :stroke-width="CHECK_STROKE_WIDTH"
        />
      </view>

      <!-- Card body: custom content wins; icon tile renders the glyph only. -->
      <view
        v-if="effectiveVariant === 'card'"
        class="sn-checkbox__card"
        :class="cardFoldClearClass"
      >
        <slot name="card" :checked="isChecked" :disabled="isDisabled">
          <view class="sn-checkbox__label-wrap">
            <text :class="['sn-checkbox__label', customLabelClass]" :style="labelStyle">
              <slot />
            </text>
            <slot name="icon" :is-checked="isChecked" />
          </view>
        </slot>
      </view>
      <view v-else class="sn-checkbox__label-wrap">
        <text :class="['sn-checkbox__label', customLabelClass]" :style="labelStyle">
          <slot />
        </text>
        <slot name="icon" :is-checked="isChecked" />
      </view>

      <view
        v-if="showInlineMarker && effectiveIndicatorPlacement === 'trailing'"
        class="sn-checkbox__icon"
        :class="{ 'sn-checkbox__icon--checked': isChecked || props.indeterminate }"
        :style="iconStyle"
        aria-hidden="true"
      >
        <SnIcon
          v-if="indeterminate"
          :icon="indeterminateIcon"
          :size="CHECK_GLYPH_SIZE"
          :stroke-width="CHECK_STROKE_WIDTH"
        />
        <SnIcon
          v-else-if="isChecked"
          :icon="checkIcon"
          :size="CHECK_GLYPH_SIZE"
          :stroke-width="CHECK_STROKE_WIDTH"
        />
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
        class="sn-checkbox__tick"
        :class="[
          isCornerIndicator
            ? `sn-checkbox__tick--${effectiveIndicatorPlacement}`
            : isChipShape && effectiveTickStyle === 'rounded'
              ? 'sn-checkbox__tick--top-left'
              : 'sn-checkbox__tick--top-right',
          {
            'sn-checkbox__tick--chip': isChipShape,
            'sn-checkbox__tick--rounded': effectiveTickStyle === 'rounded',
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
 * `iconStyle` (the same escape hatch wd-checkbox documents).
 */
.sn-checkbox {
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
.sn-checkbox__main {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--sn-mp-spacing-2);
  min-width: 0;
  overflow: visible;
}

/* Tick plate — shared box for every `type`. */
.sn-checkbox__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid var(--sn-mp-color-control-unchecked);
  color: var(--sn-mp-color-text-on-primary);
  background-color: var(--sn-mp-color-background-surface);
  box-sizing: border-box;
  transition:
    background-color 0.18s ease-out,
    border-color 0.18s ease-out;
}

.sn-checkbox--large .sn-checkbox__icon {
  width: 48rpx;
  height: 48rpx;
}

/* `circle` is the wd-checkbox default. */
.sn-checkbox--circle .sn-checkbox__icon {
  border-radius: 50%;
}
/* `square` — rounded rect. */
.sn-checkbox--square .sn-checkbox__icon {
  border-radius: var(--sn-mp-radius-sm);
}
/* `dot` — a compact square plate; checked it reads as a filled rounded chip
 * with the white check (reference demo "多选 4" parity). */
.sn-checkbox--dot .sn-checkbox__icon {
  border-radius: var(--sn-mp-radius-sm);
  width: 32rpx;
  height: 32rpx;
}
/* `button` — the whole row becomes a chip; no inner marker, the paint carries
 * the state (label turns themed while checked, mirroring wd-checkbox). The
 * checked chip clips the corner fold, so overflow stays hidden. */
.sn-checkbox--button {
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
/* Checked / indeterminate plate. The filled-plate styling lives on the
 * icon's own modifier class so the doodle skin override below stays a
 * 2-level rule (§116.2 — App cannot express a 3-level descendant selector).
 * The tick pops in with a quick scale so the state change reads at a glance. */
.sn-checkbox__icon--checked {
  background-color: var(--sn-mp-color-action-primary);
  border-color: var(--sn-mp-color-action-primary);
  animation: sn-checkbox-tick-pop 0.2s ease-out;
}

@keyframes sn-checkbox-tick-pop {
  from {
    transform: scale(0.6);
  }
  to {
    transform: scale(1);
  }
}

/* Button chip when checked — themed border + label text on the white fill
 * (wd-checkbox checked chip parity: white surface, themed border/text). */
.sn-checkbox--button.sn-checkbox--checked {
  border-color: var(--sn-mp-color-action-primary);
  background-color: var(--sn-mp-color-background-surface);
}
.sn-checkbox--button.sn-checkbox--checked .sn-checkbox__label {
  color: var(--sn-mp-color-action-primary);
}
/* The rounded fold sits top-left and eats into the chip, so rounded chips
 * reserve room for it on the BASE state — padding on the checked modifier
 * alone would make the chip grow when selected. */
.sn-checkbox--tick-rounded.sn-checkbox--button {
  padding-left: 56rpx;
}

.sn-checkbox__label-wrap {
  display: inline-flex;
  align-items: center;
  gap: var(--sn-mp-spacing-1);
  min-width: 0;
}

.sn-checkbox__label {
  font-size: var(--sn-mp-font-size-md);
  line-height: var(--sn-mp-font-line-height-normal);
  color: var(--sn-mp-color-text-primary);
  overflow-wrap: break-word;
}

.sn-checkbox--large .sn-checkbox__label {
  font-size: var(--sn-mp-font-size-lg);
}

.sn-checkbox--disabled,
.sn-checkbox--readonly {
  cursor: not-allowed;
}
.sn-checkbox--disabled .sn-checkbox__label {
  color: var(--sn-mp-color-text-disabled);
}
.sn-checkbox--disabled .sn-checkbox__icon {
  border-color: var(--sn-mp-color-text-disabled);
  background-color: var(--sn-mp-color-background-subtle);
}
.sn-checkbox--disabled.sn-checkbox--checked .sn-checkbox__icon,
.sn-checkbox--disabled.sn-checkbox--indeterminate .sn-checkbox__icon {
  background-color: var(--sn-mp-color-text-disabled);
  border-color: var(--sn-mp-color-text-disabled);
}

/* Doodle skin — hand-drawn box + offset shadow. */
.snui-skin-doodle .sn-checkbox__icon {
  border-width: 4rpx;
  border-color: var(--sn-mp-color-text-primary);
  border-radius: var(--sn-mp-radius-xs);
  box-shadow: 2rpx 2rpx 0 var(--sn-mp-color-text-primary);
}
.snui-skin-doodle .sn-checkbox__icon--checked {
  background-color: var(--sn-mp-color-text-primary);
  border-color: var(--sn-mp-color-text-primary);
}
.snui-skin-doodle .sn-checkbox__label {
  font-weight: 600;
}

/* ── AUI additive: card / icon variants + checked paint + corner tick ────── */

/* Card: the whole option becomes a selectable surface. */
.sn-checkbox--variant-card {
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

.sn-checkbox--variant-card .sn-checkbox__main {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--sn-mp-spacing-1);
}

/* Card + inline marker (left / right): the card becomes a row so the marker
 * sits vertically centred beside the copy instead of above it. */
.sn-checkbox--variant-card.sn-checkbox--indicator-leading,
.sn-checkbox--variant-card.sn-checkbox--indicator-trailing {
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.sn-checkbox--variant-card.sn-checkbox--indicator-leading .sn-checkbox__card,
.sn-checkbox--variant-card.sn-checkbox--indicator-trailing .sn-checkbox__card {
  flex: 1 1 auto;
  min-width: 0;
}

.sn-checkbox--variant-card .sn-checkbox__card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4rpx;
  white-space: normal;
  word-break: break-word;
}

/* Reserve the fold's corner for the copy (bound on the base state, so the
 * text never re-wraps when the fold appears on check). */
.sn-checkbox__card--clear-right {
  padding-right: 48rpx;
}
.sn-checkbox__card--clear-left {
  padding-left: 48rpx;
}

.sn-checkbox--variant-card .sn-checkbox__label {
  display: block;
  min-width: 0;
  white-space: normal;
}

/* Checked paint switches (only applied while checked). */
.sn-checkbox--checked-border.sn-checkbox--variant-card {
  border-color: var(--sn-mp-color-action-primary);
}

.sn-checkbox--checked-fill.sn-checkbox--variant-card {
  background-color: var(--sn-mp-color-action-primary-soft);
}

/* Corner fold. Two shapes, both aligned per corner:
 *   - `sharp`   — the straight-edged clip-path triangle (historical, default)
 *   - `rounded` — a flag whose INWARD corner carries a radius (turned page)
 * No clip-path on `rounded`, so its glyph is never cut. The glyph is CENTRED
 * on the fold's visible-area centroid (the reference look): per-corner rules
 * only pin the box; the shape rules below carry the centring paddings. */
.sn-checkbox__tick {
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
.sn-checkbox__tick--top-right {
  top: 0;
  right: 0;
  align-items: flex-start;
  justify-content: flex-end;
}

.sn-checkbox__tick--top-left {
  top: 0;
  left: 0;
  align-items: flex-start;
  justify-content: flex-start;
}

.sn-checkbox__tick--bottom-right {
  right: 0;
  bottom: 0;
  align-items: flex-end;
  justify-content: flex-end;
}

/* `sharp` — the straight-edged triangle (historical look, default). The 20rpx
 * glyph centres on the triangle centroid (40/3 ≈ 13rpx from each straight
 * edge → 3rpx padding); the check ink keeps ~4rpx of air from the diagonal. */
.sn-checkbox--tick-sharp .sn-checkbox__tick--top-right {
  clip-path: polygon(100% 0, 100% 100%, 0 0);
  padding: 3rpx 3rpx 0 0;
}
.sn-checkbox--tick-sharp .sn-checkbox__tick--top-left {
  clip-path: polygon(0 0, 100% 0, 0 100%);
  padding: 3rpx 0 0 3rpx;
}
.sn-checkbox--tick-sharp .sn-checkbox__tick--bottom-right {
  clip-path: polygon(100% 100%, 100% 0, 0 100%);
  padding: 0 3rpx 3rpx 0;
}

/* `rounded` — a quarter-DISC flag: the inward radius equals the box size, so
 * the arc sweeps across the whole fold like a turned page (no clip-path, and
 * the inward curve pulls the straight edges away from the label). Sized
 * between the historical 40rpx triangle and the first shrink pass (36rpx
 * disc, reference proportions): the 20rpx glyph centres on the disc centroid
 * (4r/3π ≈ 15.3rpx from each straight edge → 5rpx padding). */
.sn-checkbox__tick--rounded {
  width: 36rpx;
  height: 36rpx;
}
.sn-checkbox--tick-rounded .sn-checkbox__tick--top-right {
  border-bottom-left-radius: 36rpx;
  padding: 5rpx 5rpx 0 0;
}
.sn-checkbox--tick-rounded .sn-checkbox__tick--top-left {
  border-bottom-right-radius: 36rpx;
  padding: 5rpx 0 0 5rpx;
}
.sn-checkbox--tick-rounded .sn-checkbox__tick--bottom-right {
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
.sn-checkbox--tick-sharp.sn-checkbox--button.sn-checkbox--checked {
  border-top-right-radius: 0;
}
.sn-checkbox__tick--chip.sn-checkbox__tick--top-right {
  top: -12rpx;
  right: -32rpx;
}
.sn-checkbox__tick--chip.sn-checkbox__tick--top-left {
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
.sn-checkbox--variant-card .sn-checkbox__tick--top-right {
  margin-top: -18rpx;
  margin-right: -26rpx;
}
.sn-checkbox--variant-card .sn-checkbox__tick--top-left {
  margin-top: -18rpx;
  margin-left: -26rpx;
}
.sn-checkbox--variant-card .sn-checkbox__tick--bottom-right {
  margin-bottom: -18rpx;
  margin-right: -26rpx;
}

.sn-checkbox--disabled.sn-checkbox--variant-card,
.sn-checkbox--disabled,
.sn-checkbox--readonly {
  cursor: not-allowed;
}

/* ── AUI additive: label-first + inverted marker ─────────────────────────── */

.sn-checkbox--label-label-first {
  display: flex;
  width: 100%;
}
.sn-checkbox--label-label-first .sn-checkbox__main {
  flex-direction: row-reverse;
  justify-content: space-between;
  width: 100%;
}
.sn-checkbox--label-label-first .sn-checkbox__label-wrap,
.sn-checkbox--label-label-first .sn-checkbox__card {
  flex: 1 1 auto;
}

.sn-checkbox--marker-inverted.sn-checkbox--checked .sn-checkbox__label {
  color: var(--sn-mp-color-action-primary);
}
.sn-checkbox--marker-inverted.sn-checkbox--checked .sn-checkbox__icon {
  border-color: var(--sn-mp-color-action-primary);
  background-color: var(--sn-mp-color-background-surface);
  color: var(--sn-mp-color-action-primary);
}
</style>
