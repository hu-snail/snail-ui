# sn-checkbox / sn-checkbox-group — AI-Friendly Component Description

> Human-readable + AI-parseable description of the uni-end checkbox pair.
> Consumed by `@snui/cli` and `@snui/ai` (MCP) for end-aware listing.
> **`end: mp`** marker — consumed by `list_components({ end: 'mp' })`.

## Purpose

Checkbox option (`sn-checkbox`) and its multi-select container
(`sn-checkbox-group`). The group owns the array `v-model`; children read it
through `provide`/`inject` and inherit every unset prop from the group —
wot-ui's "继承自 CheckboxGroup" contract.

## Reference Library

Per AGENTS.md §112, the API surface mirrors wot-ui `wd-checkbox` /
`wd-checkbox-group` (https://wot-ui.cn/component/checkbox.html). New props
added here MUST also be added to the parity list.

## Import

```vue
<!-- easycom auto-register; no import needed -->
<sn-checkbox-group v-model="picked" :max="2">
  <sn-checkbox name="a">苹果</sn-checkbox>
  <sn-checkbox name="b">香蕉</sn-checkbox>
</sn-checkbox-group>
```

```ts
import SnCheckbox from '@snui/uni-src/components/sn-checkbox/sn-checkbox.vue';
import SnCheckboxGroup from '@snui/uni-src/components/sn-checkbox/sn-checkbox-group.vue';
```

## sn-checkbox Props

| Name                 | Type                                                                 | Default                                              | Required | Description                                                                                                                      |
| -------------------- | -------------------------------------------------------------------- | ---------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue`         | `string \| number \| boolean`                                        | `false`                                              | no       | Standalone value; ignored inside a group.                                                                                        |
| `name`               | `string \| number \| boolean`                                        | `''`                                                 | no       | Identity inside `sn-checkbox-group`.                                                                                             |
| `type`               | `'circle' \| 'square' \| 'button' \| 'dot'`                          | inherits group (`'circle'`)                          | no       | Shape preset.                                                                                                                    |
| `checkedColor`       | `string`                                                             | inherits group (`''`)                                | no       | Checked color (CSS color, inline override).                                                                                      |
| `uncheckedColor`     | `string`                                                             | inherits group (`''`)                                | no       | Unchecked color.                                                                                                                 |
| `disabled`           | `boolean`                                                            | inherits group (`false`)                             | no       | Disables this option.                                                                                                            |
| `readonly`           | `boolean`                                                            | inherits group (`false`)                             | no       | Read-only.                                                                                                                       |
| `indeterminate`      | `boolean`                                                            | `false`                                              | no       | Half-checked (highest visual priority).                                                                                          |
| `trueValue`          | `string \| number \| boolean`                                        | `true`                                               | no       | Standalone "checked" value.                                                                                                      |
| `falseValue`         | `string \| number \| boolean`                                        | `false`                                              | no       | Standalone "unchecked" value.                                                                                                    |
| `size`               | `'large' \| undefined`                                               | inherits group                                       | no       | Size preset.                                                                                                                     |
| `placement`          | `'left' \| 'right'`                                                  | inherits group (`'left'`)                            | no       | Tick position.                                                                                                                   |
| `direction`          | `'horizontal' \| 'vertical'`                                         | inherits group (`'vertical'`)                        | no       | Layout hint.                                                                                                                     |
| `maxWidth`           | `string`                                                             | `''`                                                 | no       | Max width of the label.                                                                                                          |
| `variant`            | `'default' \| 'card' \| 'icon'`                                      | inherits group (`'default'`)                         | no       | **AUI additive.** Layout variant (card / icon tile).                                                                             |
| `indicatorPlacement` | `'leading' \| 'trailing' \| 'top-left' \| 'top-right' \| 'bottom-right' \| 'none'` | derived from `placement` / variant         | no       | **AUI additive.** Marker or corner-tick position.                                                                                |
| `checkedStyle`       | `'default' \| 'border' \| 'fill' \| 'border-fill'`                   | derived from variant (`'border-fill'` for card/icon) | no       | **AUI additive.** Checked paint.                                                                                                 |
| `labelPlacement`     | `'marker-first' \| 'label-first'`                                    | inherits group                                       | no       | **AUI additive.** Label side; `label-first` pushes the marker to the far end.                                                    |
| `markerShape`        | `'base' \| 'inverted' \| 'check'`                                    | inherits group                                       | no       | **AUI additive.** Inline marker shape (`inverted` = theme plate + punched dot, `check` = white check glyph on the filled plate). |
| `tickStyle`          | `'sharp' \| 'rounded' \| 'none'`                                     | inherits group (`'sharp'`)                           | no       | **AUI additive.** Corner fold shape: `sharp` straight triangle, `rounded` turned-page quarter disc, `none` plain themed selection. |
| `customLabelClass`   | `string`                                                             | `''`                                                 | no       | Class on the label text.                                                                                                         |
| `customClass`        | `string`                                                             | `''`                                                 | no       | Class on the root node.                                                                                                          |
| `customStyle`        | `string`                                                             | `''`                                                 | no       | Inline style on the root node.                                                                                                   |

## sn-checkbox Events

| Name                | Payload   | When                                                             |
| ------------------- | --------- | ---------------------------------------------------------------- |
| `update:modelValue` | `(value)` | Standalone toggle.                                               |
| `change`            | `(value)` | Toggle (standalone value, or the child's `name` inside a group). |

## sn-checkbox Slots

| Name      | Scope                   | Description                                                                                                                                                |
| --------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —                       | Label text.                                                                                                                                                |
| `icon`    | `{ isChecked }`         | **Replaces** the built-in plate indicator entirely (checked + unchecked states are expressed by the slot content); without the slot the built-in plate renders. |
| `card`    | `{ checked, disabled }` | **AUI additive.** Card body for `variant="card"`; replaces the default label, the corner fold still applies.                                               |

## sn-checkbox-group Props

| Name                              | Type                                                                 | Default      | Required | Description                                               |
| --------------------------------- | -------------------------------------------------------------------- | ------------ | -------- | --------------------------------------------------------- |
| `modelValue`                      | `Array<string \| number \| boolean>`                                 | `[]`         | no       | Selected values.                                          |
| `type`                            | `'circle' \| 'square' \| 'button' \| 'dot'`                          | `'circle'`   | no       | Shape inherited by children.                              |
| `checkedColor` / `uncheckedColor` | `string`                                                             | `''`         | no       | Colors inherited by children.                             |
| `disabled`                        | `boolean`                                                            | `false`      | no       | Disables every child.                                     |
| `readonly`                        | `boolean`                                                            | `false`      | no       | Makes every child read-only.                              |
| `min`                             | `number`                                                             | `0`          | no       | Minimum selection count (`0` = unconstrained).            |
| `max`                             | `number`                                                             | `0`          | no       | Maximum selection count (`0` = unconstrained).            |
| `size`                            | `'large' \| undefined`                                               | `undefined`  | no       | Size inherited by children.                               |
| `placement`                       | `'left' \| 'right'`                                                  | `'left'`     | no       | Placement inherited by children.                          |
| `direction`                       | `'horizontal' \| 'vertical'`                                         | `'vertical'` | no       | Layout direction.                                         |
| `variant`                         | `'default' \| 'card' \| 'icon'`                                      | `undefined`  | no       | **AUI additive.** Layout inherited by children.           |
| `indicatorPlacement`              | `'leading' \| 'trailing' \| 'top-left' \| 'top-right' \| 'bottom-right' \| 'none'` | `undefined`  | no       | **AUI additive.** Marker placement inherited by children. |
| `checkedStyle`                    | `'default' \| 'border' \| 'fill' \| 'border-fill'`                   | `undefined`  | no       | **AUI additive.** Checked paint inherited by children.    |
| `tickStyle`                       | `'sharp' \| 'rounded' \| 'none'`                                     | `undefined`  | no       | **AUI additive.** Corner fold shape inherited by children. |
| `customClass` / `customStyle`     | `string`                                                             | `''`         | no       | Root forwarding.                                          |

## sn-checkbox-group Events

| Name                | Payload          | When                          |
| ------------------- | ---------------- | ----------------------------- |
| `update:modelValue` | `(value: Array)` | Selection changed.            |
| `change`            | `(value: Array)` | Alias of `update:modelValue`. |

## sn-checkbox-group Exposed API

| Member      | Signature                                            | Description                               |
| ----------- | ---------------------------------------------------- | ----------------------------------------- |
| `toggle`    | `(name, nextChecked: boolean) => void`               | Apply a selection change for one option.  |
| `toggleAll` | `(checked: boolean, skipDisabled?: boolean) => void` | Select / deselect every registered child. |
| `isChecked` | `(name) => boolean`                                  | Query the current selection.              |

## Tokens Consumed (end: mp)

| Token                               | Purpose                              |
| ----------------------------------- | ------------------------------------ |
| `--sn-mp-color-control-unchecked`   | Unchecked ring / border              |
| `--sn-mp-color-action-primary`      | Checked plate / chip border          |
| `--sn-mp-color-action-primary-soft` | Checked `button` chip / card fill    |
| `--sn-mp-color-control-knob`        | Tick glyph color plate               |
| `--sn-mp-color-text-on-primary`     | Tick glyph stroke                    |
| `--sn-mp-color-text-primary`        | Label text                           |
| `--sn-mp-color-text-disabled`       | Disabled label / disabled plate      |
| `--sn-mp-color-background-surface`  | Unchecked plate / `button` chip base |
| `--sn-mp-color-background-subtle`   | Disabled plate fill                  |

## Visual Behavior

- Plate tick is 40rpx (48rpx `large`); the check glyph is 22rpx with a 2.5
  stroke so it stays inside the plate on every theme.
- Checking pops the plate in (`scale 0.6 → 1`, 0.2s) — MP has no pseudo
  elements, so the animation runs on the plate itself.
- `type="dot"` renders a compact **square** plate (32rpx, radius-sm): checked
  it reads as a filled rounded chip with the white check (reference parity).
- `type="button"` renders a white chip; checked turns the border + label
  themed on the white fill and clips a **corner fold with a white check**
  into the chip's top-right (`overflow: hidden` on the chip).
- `variant="card"` marks selection with a 40rpx corner fold (`top-left` /
  `top-right` / `bottom-right`) carrying a 16rpx check glyph on sharp folds
  (20rpx on rounded — the triangle's diagonal needs the tighter glyph to keep
  air around the check), plus the themed
  border + fill. The glyph is aligned toward its corner so it is never clipped.
- `tickStyle="sharp"` (default) is the straight-edged triangle; `tickStyle=
  "rounded"` is a quarter-disc flag whose inward radius equals the box size
  (turned page, no clip-path); `tickStyle="none"` renders no fold at all —
  the themed border/fill alone carries the checked state. Rounded chips
  reserve label room on the base state, so the chip never grows on check.
  Both props inherit from the group.
- Disabled splits opacity into per-part colors: label `text-disabled`,
  plate border `text-disabled` on `background-subtle`, checked plate
  `text-disabled`.

## Accessibility

- Root is `role="checkbox"` with `aria-checked="true" | "false" | "mixed"`
  (`indeterminate` → `mixed`).
- `aria-disabled` / `aria-readonly` mirror the effective (inherited) state.
- `tabindex` flips to `-1` when disabled / read-only.
- The group is `role="group"`.

## Versioning

`@snui/uni@0.4.0` — initial release. Part of AUI-MP-008 (M1 录入类 uni components).
