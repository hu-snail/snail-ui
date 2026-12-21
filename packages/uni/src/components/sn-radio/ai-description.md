# sn-radio / sn-radio-group — AI-Friendly Component Description

> Human-readable + AI-parseable description of the uni-end radio pair.
> Consumed by `@snui/cli` and `@snui/ai` (MCP) for end-aware listing.
> **`end: mp`** marker — consumed by `list_components({ end: 'mp' })`.

## Purpose

Radio option (`sn-radio`) and its single-select container
(`sn-radio-group`). The group owns the single-value `v-model`; children read
it through `provide`/`inject` and inherit every unset prop from the group —
wot-ui's "继承自 wd-radio-group" contract. `sn-radio` is only meaningful
inside a group.

## Reference Library

Per AGENTS.md §112, the API surface mirrors wot-ui `wd-radio` /
`wd-radio-group` (https://wot-ui.cn/component/radio.html). New props added
here MUST also be added to the parity list.

## Import

```vue
<!-- easycom auto-register; no import needed -->
<sn-radio-group v-model="picked">
  <sn-radio value="a">选项 A</sn-radio>
  <sn-radio value="b">选项 B</sn-radio>
</sn-radio-group>
```

```ts
import SnRadio from '@snui/uni-src/components/sn-radio/sn-radio.vue';
import SnRadioGroup from '@snui/uni-src/components/sn-radio/sn-radio-group.vue';
```

## sn-radio Props

| Name                 | Type                                                                 | Default                                              | Required | Description                                                                                                                                                        |
| -------------------- | -------------------------------------------------------------------- | ---------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value`              | `string \| number \| boolean`                                        | `''`                                                 | no       | This option's value, matched against the group's `v-model`.                                                                                                        |
| `type`               | `'circle' \| 'dot' \| 'square' \| 'button'`                          | inherits group (`'circle'`)                          | no       | Shape preset.                                                                                                                                                      |
| `checkedColor`       | `string`                                                             | inherits group (`''`)                                | no       | Checked color (CSS color, inline override).                                                                                                                        |
| `uncheckedColor`     | `string`                                                             | inherits group (`''`)                                | no       | Unchecked color.                                                                                                                                                   |
| `disabled`           | `boolean`                                                            | inherits group (`false`)                             | no       | Disables this option.                                                                                                                                              |
| `readonly`           | `boolean`                                                            | inherits group (`false`)                             | no       | Read-only.                                                                                                                                                         |
| `placement`          | `'left' \| 'right'`                                                  | inherits group (`'left'`)                            | no       | Marker position.                                                                                                                                                   |
| `direction`          | `'horizontal' \| 'vertical'`                                         | inherits group (`'vertical'`)                        | no       | Layout hint.                                                                                                                                                       |
| `variant`            | `'default' \| 'card' \| 'icon'`                                      | inherits group (`'default'`)                         | no       | **AUI additive.** Layout variant (card / icon tile).                                                                                                               |
| `indicatorPlacement` | `'leading' \| 'trailing' \| 'top-left' \| 'top-right' \| 'bottom-right' \| 'none'` | derived from `placement` / variant         | no       | **AUI additive.** Marker or corner-tick position.                                                                                                                  |
| `checkedStyle`       | `'default' \| 'border' \| 'fill' \| 'border-fill'`                   | derived from variant (`'border-fill'` for card/icon) | no       | **AUI additive.** Checked paint.                                                                                                                                   |
| `labelPlacement`     | `'marker-first' \| 'label-first'`                                    | inherits group                                       | no       | **AUI additive.** Label side; `label-first` pushes the marker to the far end.                                                                                      |
| `markerShape`        | `'base' \| 'inverted' \| 'check'`                                    | inherits group                                       | no       | **AUI additive.** Inline marker shape (`inverted` = theme plate + punched dot, `check` = white check glyph on the filled plate; card + trailing derive the check). |
| `tickStyle`          | `'sharp' \| 'rounded' \| 'none'`                                     | inherits group (`'sharp'`)                           | no       | **AUI additive.** Corner fold shape: `sharp` straight triangle, `rounded` turned-page quarter disc, `none` plain themed selection.                                  |
| `customLabelClass`   | `string`                                                             | `''`                                                 | no       | Class on the label text.                                                                                                                                           |
| `customClass`        | `string`                                                             | `''`                                                 | no       | Class on the root node.                                                                                                                                            |
| `customStyle`        | `string`                                                             | `''`                                                 | no       | Inline style on the root node.                                                                                                                                     |

## sn-radio Events

| Name     | Payload   | When                                                   |
| -------- | --------- | ------------------------------------------------------ |
| `change` | `(value)` | This option was selected (payload is its own `value`). |

## sn-radio Slots

| Name      | Scope                   | Description                                                                                                                                                |
| --------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —                       | Label text.                                                                                                                                                |
| `card`    | `{ checked, disabled }` | **AUI additive.** Card body for `variant="card"`; replaces the default label, the corner fold still applies.                                               |
| `icon`    | `{ isChecked }`         | **AUI additive.** **Replaces** the built-in ring/dot marker entirely (checked + unchecked states are expressed by the slot content); without the slot the built-in marker renders. |

## sn-radio-group Props

| Name                              | Type                                                                 | Default      | Required | Description                                               |
| --------------------------------- | -------------------------------------------------------------------- | ------------ | -------- | --------------------------------------------------------- |
| `modelValue`                      | `string \| number \| boolean \| undefined`                           | `undefined`  | no       | Currently selected value.                                 |
| `type`                            | `'circle' \| 'dot' \| 'square' \| 'button'`                          | `'circle'`   | no       | Shape inherited by children.                              |
| `checkedColor` / `uncheckedColor` | `string`                                                             | `''`         | no       | Colors inherited by children.                             |
| `disabled`                        | `boolean`                                                            | `false`      | no       | Disables every child.                                     |
| `readonly`                        | `boolean`                                                            | `false`      | no       | Makes every child read-only.                              |
| `placement`                       | `'left' \| 'right'`                                                  | `'left'`     | no       | Placement inherited by children.                          |
| `direction`                       | `'horizontal' \| 'vertical'`                                         | `'vertical'` | no       | Layout direction.                                         |
| `allowUncheck`                    | `boolean`                                                            | `false`      | no       | Tapping the selected radio clears the selection.          |
| `variant`                         | `'default' \| 'card' \| 'icon'`                                      | `undefined`  | no       | **AUI additive.** Layout inherited by children.           |
| `indicatorPlacement`              | `'leading' \| 'trailing' \| 'top-left' \| 'top-right' \| 'bottom-right' \| 'none'` | `undefined`  | no       | **AUI additive.** Marker placement inherited by children. |
| `checkedStyle`                    | `'default' \| 'border' \| 'fill' \| 'border-fill'`                   | `undefined`  | no       | **AUI additive.** Checked paint inherited by children.    |
| `tickStyle`                       | `'sharp' \| 'rounded' \| 'none'`                                     | `undefined`  | no       | **AUI additive.** Corner fold shape inherited by children. |
| `customClass` / `customStyle`     | `string`                                                             | `''`         | no       | Root forwarding.                                          |

## sn-radio-group Events

| Name                | Payload   | When                                                             |
| ------------------- | --------- | ---------------------------------------------------------------- |
| `update:modelValue` | `(value)` | Selection changed (`undefined` when cleared via `allowUncheck`). |
| `change`            | `(value)` | Alias of `update:modelValue`.                                    |

## sn-radio-group Exposed API

| Member      | Signature            | Description                      |
| ----------- | -------------------- | -------------------------------- |
| `select`    | `(value) => void`    | Select a value programmatically. |
| `isChecked` | `(value) => boolean` | Query the current selection.     |

## Tokens Consumed (end: mp)

| Token                               | Purpose                              |
| ----------------------------------- | ------------------------------------ |
| `--sn-mp-color-control-unchecked`   | Unchecked ring                       |
| `--sn-mp-color-action-primary`      | Checked ring fill                    |
| `--sn-mp-color-control-knob`        | Inner dot plate                      |
| `--sn-mp-color-action-primary-soft` | Checked `button` chip / card fill    |
| `--sn-mp-color-background-surface`  | Unchecked ring / `button` chip base  |
| `--sn-mp-color-background-subtle`   | Disabled marker fill                 |
| `--sn-mp-color-text-disabled`       | Disabled label / disabled ring       |
| `--sn-mp-color-text-primary`        | Label text                           |

## Visual Behavior

- Ring marker is 40rpx (32rpx `dot`); the inner knob dot is 20rpx (16rpx
  `dot`) and pops in (`scale 0 → 1`, 0.2s) when checked.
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
  ring `text-disabled` on `background-subtle`, checked ring `text-disabled`.

## Accessibility

- Root is `role="radio"` with `aria-checked="true" | "false"`.
- `aria-disabled` / `aria-readonly` mirror the effective (inherited) state.
- `tabindex` flips to `-1` when disabled / read-only.
- The group is `role="radiogroup"`.

## Versioning

`@snui/uni@0.4.0` — initial release. Part of AUI-MP-009 (M1 录入类 uni components).
