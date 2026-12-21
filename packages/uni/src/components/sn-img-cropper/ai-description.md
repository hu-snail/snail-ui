# sn-img-cropper — AI-Friendly Component Description

> Human-readable + AI-parseable description of the uni-end sn-img-cropper component.
> Consumed by `@snui/cli` and `@snui/ai` (MCP) for end-aware listing.
> **`end: mp`** marker — consumed by `list_components({ end: 'mp' })`.

## Purpose

WeChat-style image cropper layer. The image is panned / zoomed / rotated inside
a fixed crop window; `confirm` **rasterizes the crop for real** through an
off-screen canvas and reports the cropped image path + base64 together with the
geometry. A circular guide (avatar) and ratio presets are built in.

## Reference Library

Per AGENTS.md §112, this component's base prop surface mirrors wot-ui
`wd-img-cropper` (https://wot-ui.cn/component/img-cropper.html). The additive
capabilities below are AUI extensions registered in §112.3a; they are listed in
this file rather than added to the parity list.

## Real rasterization (AUI additive — deep refactor)

The original component only reported geometry and could not crop a bitmap. Now:

- `sn-img-cropper-core.ts` holds the pure geometry (ratio → frame, aspect-fill
  cover scale, the translate → rotate → scale draw ops, source rectangle and
  pan clamping). Preview and rasterization share the same maths.
- `sn-img-cropper-canvas.ts` resolves four canvas hosts — uni-app x W3C
  (`UniCanvasElement`), uni-app x MP (`createCanvasContextAsync`), classic uni
  (`createCanvasContext` + `draw()`), and H5 / tests (DOM `<canvas>`) — draws the
  source image and exports a **file path AND base64**.
- `confirm` returns `path` (temp file on MP, data URL on W3C), `base64`, the
  bitmap `width` / `height`, the `fileType`, `shape` and `ratio`, plus the
  original geometry fields (`offsetX`, `offsetY`, `scale`, `rotate`, `source`,
  `frame`).
- If no canvas surface is available, `cropError` is emitted with a structured
  error (`CAPABILITY_UNSUPPORTED` / `DRAW_FAILED` / `EXPORT_FAILED`) and
  `confirm` still reports geometry — the component never throws.

`exportScale` / `quality` / `fileType` are now **real**: they size / encode the
exported bitmap. `imgWidth` / `imgHeight` remain preview-only sizing.

## WeChat-style layout + avatar (AUI additive)

- Full-bleed dark stage with a top cancel / title / confirm bar, a centred crop
  window with a rule-of-thirds grid and corner brackets, a ratio-preset row and
  a bottom rotate / reset toolbar.
- `shape: 'circle'` swaps the grid for a circular avatar guide. **The circle is
  a preview guide only** — the exported bitmap stays rectangular, so hosts can
  apply their own mask.
- `ratioPresets: string[]` renders ratio chips; tapping one emits `ratiochange`
  and re-fits the image.

## Import

```vue
<!-- easycom auto-register; no import needed -->
<sn-img-cropper
  v-model="visible"
  img-src="…"
  aspect-ratio="1:1"
  shape="circle"
  :ratio-presets="['1:1', '3:4']"
  @confirm="onConfirm"
/>
```

```ts
import { SnImgCropper } from '@snui/uni';
import type { SnImgCropperResult } from '@snui/uni/src/components/sn-img-cropper/sn-img-cropper.vue';
```

## Props

| Name                | Type               | Default              | Required          | Description                                                        |
| ------------------- | ------------------ | -------------------- | ----------------- | ------------------------------------------------------------------ |
| `modelValue`        | `boolean`          | `false`              | no                | Whether the layer is visible (`v-model`).                          |
| `imgSrc`            | `string`           | `''`                 | yes (in practice) | Source image URL.                                                  |
| `imgWidth`          | `number \| string` | `undefined`          | no                | Preview image width; a number is rpx, a string is verbatim (`%`).  |
| `imgHeight`         | `number \| string` | `undefined`          | no                | Preview image height; a number is rpx, a string is verbatim (`%`). |
| `exportScale`       | `number`           | `1`                  | no                | Export bitmap scale multiplier.                                    |
| `quality`           | `number`           | `0.92`               | no                | Export image quality, 0–1 (jpg).                                   |
| `fileType`          | `'png' \| 'jpg'`   | `'png'`              | no                | Export image type.                                                 |
| `disabledRotate`    | `boolean`          | `false`              | no                | Disable rotation entirely.                                         |
| `maxScale`          | `number`           | `3`                  | no                | Maximum zoom factor.                                               |
| `cancelButtonText`  | `string`           | `'取消'`             | no                | Cancel button label.                                               |
| `confirmButtonText` | `string`           | `'完成'`             | no                | Confirm button label.                                              |
| `aspectRatio`       | `string`           | `'1:1'`              | no                | Crop-frame ratio, `"width:height"`.                                |
| `customClass`       | `string`           | `''`                 | no                | Custom class for the root node.                                    |
| `customStyle`       | `string`           | `''`                 | no                | Custom inline style for the root node.                             |
| `shape`             | `'square' \| 'circle'` | `'square'`       | no                | AUI: circular avatar preview guide (output stays rectangular).     |
| `ratioPresets`      | `string[]`         | `['1:1','4:3','9:16']`| no                | AUI: ratio chips above the toolbar; empty hides the row.           |
| `title`             | `string`           | `'裁剪图片'`         | no                | AUI: top-bar title.                                                |

## Events

| Name                | Payload                  | Description                                        |
| ------------------- | ------------------------ | -------------------------------------------------- |
| `update:modelValue` | `boolean`                | Visibility change (`v-model`).                     |
| `confirm`           | `SnImgCropperResult`     | Crop confirmed (async rasterization); layer closes.|
| `cancel`            | —                        | Crop cancelled; layer closes.                      |
| `imgloaded`         | `{ src }`                | The `<image>` reported `load`.                     |
| `imgloaderror`      | `{ error }`              | The `<image>` reported `error`.                    |
| `ratiochange`       | `string`                 | AUI: a ratio chip was tapped (`"width:height"`).   |
| `cropError`         | `CropRasterError`        | AUI: rasterization failed (structured code).       |

### `SnImgCropperResult`

| Field                 | Type                      | Meaning                                                    |
| --------------------- | ------------------------- | ---------------------------------------------------------- |
| `offsetX` / `offsetY` | `number`                  | Applied translation in rpx.                                |
| `scale`               | `number`                  | Applied zoom factor.                                       |
| `rotate`              | `number`                  | Applied rotation in degrees (multiple of 90).              |
| `source`              | `{ x, y, width, height }` | Source rectangle covered by the frame, in source-image px. |
| `frame`               | `{ width, height }`       | Crop-frame size in rpx.                                    |
| `path`                | `string`                  | Cropped image path (temp file / data URL); `''` on failure.|
| `base64`              | `string`                  | Cropped image base64 (no prefix); `''` when unavailable.   |
| `width` / `height`    | `number`                  | Cropped bitmap size in device px.                          |
| `fileType`            | `'png' \| 'jpg'`          | Actual export format.                                      |
| `shape`               | `'square' \| 'circle'`    | Preview shape used for the crop.                           |
| `ratio`               | `string`                  | Ratio used for the crop.                                   |

## Slots

None.

## Tokens Consumed (end: mp)

| Token                 | CSS Variable                        | Purpose                                   |
| --------------------- | ----------------------------------- | ----------------------------------------- |
| Background solid      | `--sn-mp-color-background-solid`    | Full-bleed dark stage                     |
| Background overlay    | `--sn-mp-color-background-overlay`  | Frame plate behind the image              |
| Background elevated   | `--sn-mp-color-background-elevated` | Top bar / ratio chips / toolbar / footer  |
| Text on primary       | `--sn-mp-color-text-on-primary`     | Title, grid, action labels                |
| Action primary        | `--sn-mp-color-action-primary`      | Corners, circle guide, active chip        |
| Font size SM/MD       | `--sn-mp-font-size-sm/md`           | Labels                                    |
| Line height normal    | `--sn-mp-font-line-height-normal`   | Labels                                    |
| Radius full           | `--sn-mp-radius-full`               | Round chips / tools / circle guide        |
| Spacing               | `--sn-mp-spacing-*`                 | Bars, chips, tools, footer                |

## Accessibility

- The layer root carries `role="dialog"`, `aria-modal="true"` and
  `aria-label="image cropper: <src>"`.
- Top cancel / confirm, rotate, reset and ratio chips are `role="button"` with
  `aria-label`s.
- Grid, corners and the circle guide are `aria-hidden="true"` — guides, not
  content.
- Gestures are touch-only (mobile end).

## Dispose

No listener and no timer. A sequence counter guards the async raster callback
so a late export cannot emit after unmount or a newer confirm; `onBeforeUnmount`
drops the gesture snapshot and invalidates pending confirms (AGENTS.md §41).
`sn-popup` owns its animation timer.

## Versioning

`@snui/uni@0.4.0` — initial release. Part of the M2 display-category uni
components (qr-code / table / image-preview / video-preview / img-cropper).
Deep refactor: real canvas rasterization + WeChat-style layout added as AUI
extensions (changeset: minor).
