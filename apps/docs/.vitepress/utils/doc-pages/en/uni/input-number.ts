/** InputNumber · uni-app x (uni-app x) — English page data. Props from sn-input-number.vue; demos from the en page. */
import type { SnDocPageData } from '../../../components/doc-page/types';

export const inputNumberDocPageEn: SnDocPageData = {
  crumbs: [
    { text: 'Docs', link: '/en/' },
    { text: 'Form Components' },
    { text: 'InputNumber · uni-app x' },
  ],
  title: 'InputNumber · uni-app x',
  badges: [
    { label: 'Stable', tone: 'ok', icon: 'stable' },
    { label: 'uni-app x mobile', tone: 'accent', icon: 'dual' },
    { label: 'AI-Token Ready', tone: 'warn', icon: 'ai' },
  ],
  description: [{ t: 'text', s: 'Basic sn-input-number: min / max bounds, step and precision.' }],
  quickActions: [
    { icon: 'copy', label: 'Add @snui/uni', copy: 'pnpm add @snui/uni', copiedLabel: 'Copied' },
    {
      icon: 'link',
      label: 'View source',
      href: 'https://github.com/hu-snail/snail-ui/tree/main/packages/uni/src/components/sn-input-number',
    },
  ],
  features: [
    { text: 'rpx scales across devices', icon: 'layers' },
    { text: 'easycom auto-registration', icon: 'eco' },
    { text: 'Touch-optimised interaction', icon: 'touch' },
  ],
  usage: {
    hint: [
      {
        t: 'text',
        s: 'uni-app x registers components through easycom; an explicit import is only needed when you opt out.',
      },
    ],
    fileLabel: 'InputNumber · uni-app x.vue',
    meta: 'Vue 3 · <script setup>',
    code: `
<script setup lang="ts">
import { InputNumber } from '@snui/uni';
</script>

<template>
  <sn-input-number />
</template>`,
  },
  demos: [
    {
      name: 'input-number-mp-basic',
      title: 'Basic usage',
      blurb: 'Basic sn-input-number: min / max bounds, step and precision.',
    },
    {
      name: 'input-number-mp-theme',
      title: 'Theme (theme)',
      blurb:
        'default / primary / outline-split / outline + circle pill with circular buttons (buttonColor for themable circles).',
    },
    {
      name: 'input-number-mp-round',
      title: 'Rounded (round)',
      blurb: 'Pill-shaped steppers across the default / outline / primary themes.',
    },
    {
      name: 'input-number-mp-size',
      title: 'Size (size)',
      blurb:
        'Five presets (mini / tiny / small / medium / large); actions, field, font and glyph scale together.',
    },
    {
      name: 'input-number-mp-long-press',
      title: 'Long-press repeat (longPress)',
      blurb: 'longPress keeps stepping while held; step sets the stride.',
    },
    {
      name: 'input-number-mp-animation',
      title: 'Rolling number animation (animation)',
      blurb:
        'animation rolls the field text up on increase and down on decrease — the same roll layer across default / primary / circle / outline.',
    },
    {
      name: 'input-number-mp-disabled',
      title: 'Disabled',
      blurb: 'disabled blocks every interaction.',
    },
    {
      name: 'input-number-mp-controls',
      title:
        'Disabling the field and each button independently (`disableInput` / `disableMinus` / `disablePlus` / `withoutInput` / `inputWidth`)',
      blurb:
        'disableInput / disableMinus / disablePlus; withoutInput leaves the buttons only; inputWidth.',
    },
    {
      name: 'input-number-mp-step-strictly',
      title: 'Step snapping (stepStrictly)',
      blurb:
        'stepStrictly snaps values onto the step grid — integer and decimal steps, with bounds correction.',
    },
    {
      name: 'input-number-mp-allow-null',
      title: 'Nullable input (allowNull)',
      blurb: 'allowNull + placeholder: the field may stay empty; inputWidth widens it.',
    },
    {
      name: 'input-number-mp-before-change',
      title: 'Commit veto (beforeChange)',
      blurb: 'beforeChange veto — a synchronous even-only guard and a 600ms async Promise check.',
    },
    {
      name: 'input-number-mp-commit-timing',
      title: 'Commit timing & input attrs',
      blurb: 'immediateChange=false; updateOnInit; inputType; adjustPosition.',
    },
    {
      name: 'input-number-mp-custom-class',
      title: 'Custom styling (`customClass` / `customStyle`)',
      blurb: 'The customClass and customStyle mount points, alone and combined.',
    },
  ],
  props: {
    hint: [],
    rows: [
      {
        name: 'modelValue',
        type: 'number | string',
        default: '0',
        desc: 'Bound value (`v-model`).',
      },
      { name: 'min', type: 'number', default: '1', desc: 'Lower bound.' },
      { name: 'max', type: 'number', default: 'Number.MAX_SAFE_INTEGER', desc: 'Upper bound.' },
      { name: 'step', type: 'number', default: '1', desc: 'Increment / decrement step.' },
      {
        name: 'stepStrictly',
        type: 'boolean',
        default: 'false',
        desc: 'Snap every committed value onto the `step` grid.',
      },
      {
        name: 'precision',
        type: 'number | string',
        default: '0',
        desc: 'Decimal places kept after every commit.',
      },
      { name: 'disabled', type: 'boolean', default: 'false', desc: 'Disables the whole stepper.' },
      {
        name: 'disableInput',
        type: 'boolean',
        default: 'false',
        desc: 'Disables the editable field only (buttons stay live).',
      },
      {
        name: 'disableMinus',
        type: 'boolean',
        default: 'false',
        desc: 'Disables the minus button only.',
      },
      {
        name: 'disablePlus',
        type: 'boolean',
        default: 'false',
        desc: 'Disables the plus button only.',
      },
      {
        name: 'withoutInput',
        type: 'boolean',
        default: 'false',
        desc: 'Hide the field — buttons only.',
      },
      {
        name: 'inputWidth',
        type: 'number | string | undefined',
        default: 'undefined',
        desc: 'Field width. A number is treated as an rpx design value.',
      },
      {
        name: 'allowNull',
        type: 'boolean',
        default: 'false',
        desc: 'Allow the field to hold an empty string.',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        desc: 'Placeholder shown while the field is empty.',
      },
      {
        name: 'adjustPosition',
        type: 'boolean',
        default: 'true',
        desc: 'Auto-scroll the page when the soft keyboard covers the field.',
      },
      {
        name: 'longPress',
        type: 'boolean',
        default: 'false',
        desc: 'Repeat the step while the button is held down.',
      },
      {
        name: 'immediateChange',
        type: 'boolean',
        default: 'true',
        desc: 'Emit while typing; `false` commits on blur / button only.',
      },
      {
        name: 'updateOnInit',
        type: 'boolean',
        default: 'true',
        desc: 'Emit a corrected value on mount (clamped / snapped / rounded).',
      },
      {
        name: 'inputType',
        type: "'number' | 'digit'",
        default: "'digit'",
        desc: 'Native keyboard type for the field.',
      },
      {
        name: 'theme',
        type: 'InputNumberTheme',
        default: "'default'",
        desc: 'Visual theme. `circle` is AUI-additive: gray pill track with circular end buttons.',
      },
      {
        name: 'size',
        type: "'mini' | 'tiny' | 'small' | 'medium' | 'large'",
        default: "'medium'",
        desc: 'AUI-additive: size preset scaling actions, field, font, glyph and divider.',
      },
      { name: 'round', type: 'boolean', default: 'false', desc: 'Fully rounded action buttons.' },
      {
        name: 'buttonColor',
        type: 'string | undefined',
        default: 'undefined',
        desc: 'AUI-additive: action-button fill (CSS color / `var(--sn-mp-color-*)`); overrides theme fills, glyph flips to on-primary.',
      },
      {
        name: 'animation',
        type: 'boolean',
        default: 'false',
        desc: 'AUI-additive: rolling number animation. Every committed change rolls the field text up (increase) / down (decrease); typing drafts and the mount-time correction never roll.',
      },
      { name: 'customClass', type: 'string', default: "''", desc: 'Class on the root node.' },
      {
        name: 'customStyle',
        type: 'string',
        default: "''",
        desc: 'Inline style on the root node.',
      },
    ],
  },
  ai: {
    badge: 'ai-description.md · bundled',
    heading: 'A machine-readable contract for LLMs',
    copy: 'InputNumber · uni-app x ships an AI-friendly description consumed by @snui/cli generateDocs() and generateLlmsTxt().',
    chip: "import { InputNumber } from '@snui/uni';",
    chipCopy: "import { InputNumber } from '@snui/uni';",
    stats: [
      { key: 'intent.action', value: 'sn-input-number', tone: 'accent' },
      { key: 'intent.end', value: 'uni', tone: 'cyan' },
      { key: 'unit', value: 'rpx', tone: 'ok' },
    ],
  },
  pager: {
    prev: { text: 'PlateInput', link: '/en/components/uni/plate-input' },
    next: { text: 'Search', link: '/en/components/uni/search' },
  },
  toc: [
    { id: 'usage', text: 'Usage' },
    { id: 'demos', text: 'Examples' },
    { id: 'api', text: 'API reference' },
    { id: 'ai-native', text: 'AI-native integration' },
  ],
};
