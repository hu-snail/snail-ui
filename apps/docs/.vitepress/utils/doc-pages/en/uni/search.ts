/** Search · uni-app x (uni-app x) — English page data. Props from sn-search.vue; demos from the en page. */
import type { SnDocPageData } from '../../../components/doc-page/types';

export const searchDocPageEn: SnDocPageData = {
  crumbs: [
    { text: 'Docs', link: '/en/' },
    { text: 'Form Components' },
    { text: 'Search · uni-app x' },
  ],
  title: 'Search · uni-app x',
  badges: [
    { label: 'Stable', tone: 'ok', icon: 'stable' },
    { label: 'uni-app x mobile', tone: 'accent', icon: 'dual' },
    { label: 'AI-Token Ready', tone: 'warn', icon: 'ai' },
  ],
  description: [
    {
      t: 'text',
      s: 'Cross-end search field for uni-app x (H5 / WeChat MP / App). easycom auto-registration (',
    },
    { t: 'code', s: 'components/sn-search/sn-search.vue' },
    { t: 'text', s: ' → ' },
    { t: 'code', s: '<sn-search>' },
    { t: 'text', s: '); geometry in ' },
    { t: 'code', s: 'rpx' },
    { t: 'text', s: ', colors from ' },
    { t: 'code', s: '--sn-mp-*' },
    {
      t: 'text',
      s: ' tokens. The component only handles input and events — the actual query runs ',
    },
  ],
  quickActions: [
    { icon: 'copy', label: 'Add @snui/uni', copy: 'pnpm add @snui/uni', copiedLabel: 'Copied' },
    {
      icon: 'link',
      label: 'View source',
      href: 'https://github.com/hu-snail/snail-ui/tree/main/packages/uni/src/components/sn-search',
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
    fileLabel: 'Search · uni-app x.vue',
    meta: 'Vue 3 · <script setup>',
    code: `
<script setup lang="ts">
import { Search } from '@snui/uni';
</script>

<template>
  <sn-search />
</template>`,
  },
  demos: [
    { name: 'search-mp-basic', title: 'Basic usage', blurb: 'v-model binding + the search event.' },
    {
      name: 'search-mp-card',
      title: 'Floating search card (`variant="card"`)',
      blurb:
        'Rounded white card with soft shadow: left-aligned input + optional camera shortcut + divider + search button.',
    },
    {
      name: 'search-mp-variant',
      title: 'Variants (`variant`: `plain` / `filled` / `light`)',
      blurb: 'Three variants: plain / filled / light.',
    },
    {
      name: 'search-mp-cancel',
      title: 'Cancel button (`cancelTxt` / `hideCancel`)',
      blurb: '`cancelTxt` + the `cancel` event; `hideCancel` removes the button.',
    },
    {
      name: 'search-mp-placeholder-left',
      title: 'Left-aligned placeholder (`placeholderLeft`)',
      blurb: '`placeholderLeft` keeps the placeholder text on the left.',
    },
    {
      name: 'search-mp-disabled',
      title: 'Disabled (`disabled`)',
      blurb: '`disabled` locks typing and clearing.',
    },
    {
      name: 'search-mp-maxlength',
      title: 'Character cap (`maxlength`)',
      blurb: '`maxlength` caps the typeable characters (`-1` = unlimited).',
    },
    {
      name: 'search-mp-focus',
      title: 'Focus (`focus` / `focusWhenClear`)',
      blurb: '`focus` focuses on mount; `focusWhenClear` refocuses after clear.',
    },
    {
      name: 'search-mp-custom-style',
      title: 'Inner-input & root styling (`customInputClass` / `customClass` / `customStyle`)',
      blurb:
        '`customInputClass` is appended to the inner input; `customClass` / `customStyle` restyle the root frame and fill.',
    },
    {
      name: 'search-mp-placeholder-style',
      title: 'Placeholder styling (`placeholderStyle` / `placeholderClass`)',
      blurb: '`placeholderStyle` / `placeholderClass` affect only the placeholder text.',
    },
  ],
  props: {
    hint: [],
    rows: [
      { name: 'modelValue', type: 'string', default: "''", desc: 'Bound query text (v-model).' },
      {
        name: 'customInputClass',
        type: 'string',
        default: "''",
        desc: 'Class on the inner native `<input>`.',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "'搜索'",
        desc: 'Placeholder text. wd-search defaults to `搜索`.',
      },
      {
        name: 'cancelTxt',
        type: 'string',
        default: "'取消'",
        desc: 'Text of the right-hand cancel button.',
      },
      {
        name: 'variant',
        type: "'plain' | 'filled' | 'light' | 'card'",
        default: "'plain'",
        desc: '`card` is an AUI-additive floating white surface (shadow + left-aligned input + camera + search action).',
      },
      {
        name: 'hideCancel',
        type: 'boolean',
        default: 'false',
        desc: 'Hide the right-hand cancel text entirely.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        desc: 'Disables interaction; a tap on the root still emits `click`.',
      },
      {
        name: 'maxlength',
        type: 'number | string',
        default: '-1',
        desc: 'Max character length. `-1` means unlimited.',
      },
      {
        name: 'placeholderLeft',
        type: 'boolean',
        default: 'false',
        desc: 'Left-align the placeholder instead of centering it.',
      },
      { name: 'focus', type: 'boolean', default: 'false', desc: 'Focus the field on mount.' },
      {
        name: 'focusWhenClear',
        type: 'boolean',
        default: 'false',
        desc: 'Refocus the field after the clear button is tapped.',
      },
      {
        name: 'placeholderStyle',
        type: 'string',
        default: "''",
        desc: 'Inline style declarations for the placeholder pseudo-element.',
      },
      {
        name: 'placeholderClass',
        type: 'string',
        default: "''",
        desc: 'Class applied to the placeholder pseudo-element.',
      },
      { name: 'customClass', type: 'string', default: "''", desc: 'Class on the root wrapper.' },
      {
        name: 'customStyle',
        type: 'string',
        default: "''",
        desc: 'Inline style on the root wrapper.',
      },
      {
        name: 'showCamera',
        type: 'boolean',
        default: 'false',
        desc: 'Show the camera shortcut in card mode; tapping emits `camera`.',
      },
      {
        name: 'searchBtnText',
        type: 'string',
        default: "'搜索'",
        desc: 'Label of the trailing card search button; tapping emits `search`.',
      },
      {
        name: 'hideSearchBtn',
        type: 'boolean',
        default: 'false',
        desc: 'Hide the trailing card search button and the divider.',
      },
    ],
  },
  ai: {
    badge: 'ai-description.md · bundled',
    heading: 'A machine-readable contract for LLMs',
    copy: 'Search · uni-app x ships an AI-friendly description consumed by @snui/cli generateDocs() and generateLlmsTxt().',
    chip: "import { Search } from '@snui/uni';",
    chipCopy: "import { Search } from '@snui/uni';",
    stats: [
      { key: 'intent.action', value: 'sn-search', tone: 'accent' },
      { key: 'intent.end', value: 'uni', tone: 'cyan' },
      { key: 'unit', value: 'rpx', tone: 'ok' },
    ],
  },
  pager: {
    prev: { text: 'InputNumber', link: '/en/components/uni/input-number' },
    next: { text: 'Checkbox', link: '/en/components/uni/checkbox' },
  },
  toc: [
    { id: 'usage', text: 'Usage' },
    { id: 'demos', text: 'Examples' },
    { id: 'api', text: 'API reference' },
    { id: 'ai-native', text: 'AI-native integration' },
  ],
};
