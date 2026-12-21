/**
 * Search 搜索框（uni 端）组件详情页数据。
 *
 * Props 与默认值取自 sn-search.vue 的 defineProps / withDefaults；
 * demo 取自该页原有的 <Demo> 块。未经验证的值一律不写。
 */
import type { SnDocPageData } from '../../../components/doc-page/types';

export const searchDocPage: SnDocPageData = {
  crumbs: [{ text: '文档首页', link: '/' }, { text: '录入组件 Form' }, { text: 'Search 搜索框' }],
  title: 'Search 搜索框',
  badges: [
    { label: 'Stable', tone: 'ok', icon: 'stable' },
    { label: 'uni-app x 移动端', tone: 'accent', icon: 'dual' },
    { label: 'AI-Token Ready', tone: 'warn', icon: 'ai' },
  ],
  description: [
    { t: 'text', s: '跨 uni-app x 多端的搜索输入框。easycom 自动注册（' },
    { t: 'code', s: 'components/sn-search/sn-search.vue' },
    { t: 'text', s: ' → ' },
    { t: 'code', s: '<sn-search>' },
    { t: 'text', s: '），几何值使用 ' },
    { t: 'code', s: 'rpx' },
    { t: 'text', s: '，颜色全部走 ' },
    { t: 'code', s: '--sn-mp-*' },
    { t: 'text', s: ' token。组件只负责输入与事件，真正的查询由宿主在 ' },
    { t: 'code', s: 'search' },
    { t: 'text', s: ' 事件里执行。' },
  ],
  quickActions: [
    {
      icon: 'copy',
      label: 'pnpm add @snui/uni',
      copy: 'pnpm add @snui/uni',
      copiedLabel: '已复制',
    },
    {
      icon: 'link',
      label: '查看源码',
      href: 'https://github.com/hu-snail/snail-ui/tree/main/packages/uni/src/components/sn-search',
    },
  ],
  features: [
    { text: 'rpx 跨设备缩放', icon: 'layers' },
    { text: 'easycom 自动注册', icon: 'eco' },
    { text: '触控交互优化', icon: 'touch' },
  ],
  usage: {
    hint: [
      { t: 'text', s: 'uni-app x 走 easycom 自动注册，无需手动 import；如需显式引入见下方代码。' },
    ],
    fileLabel: 'Search 搜索框.vue',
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
    { name: 'search-mp-basic', title: '基础用法', blurb: 'v-model 绑定 + search 事件。' },
    {
      name: 'search-mp-card',
      title: '悬浮卡片搜索框（`variant="card"`）',
      blurb: '白底圆角柔影卡片：左对齐输入 + 可选相机入口 + 分割线 + 搜索按钮。',
    },
    {
      name: 'search-mp-variant',
      title: '变体（`variant`：`plain` / `filled` / `light`）',
      blurb: '三种 variant：plain / filled / light。',
    },
    {
      name: 'search-mp-cancel',
      title: '取消按钮（`cancelTxt` / `hideCancel`）',
      blurb: 'cancelTxt + cancel 事件；hideCancel 隐藏取消按钮。',
    },
    {
      name: 'search-mp-placeholder-left',
      title: '占位符左对齐（`placeholderLeft`）',
      blurb: 'placeholderLeft 让占位文本靠左。',
    },
    {
      name: 'search-mp-disabled',
      title: '禁用（`disabled`）',
      blurb: 'disabled 锁掉输入与清空。',
    },
    {
      name: 'search-mp-maxlength',
      title: '字数上限（`maxlength`）',
      blurb: 'maxlength 限制可输入字符数（-1 不限制）。',
    },
    {
      name: 'search-mp-focus',
      title: '聚焦（`focus` / `focusWhenClear`）',
      blurb: 'focus 挂载即聚焦；focusWhenClear 清空后重新聚焦。',
    },
    {
      name: 'search-mp-custom-style',
      title: '输入节点与根节点样式（`customInputClass` / `customClass` / `customStyle`）',
      blurb:
        'customInputClass 追加到内部输入节点；customClass / customStyle 改根包装的外框与底色。',
    },
    {
      name: 'search-mp-placeholder-style',
      title: '占位符样式（`placeholderStyle` / `placeholderClass`）',
      blurb: 'placeholderStyle / placeholderClass 只作用于占位文本。',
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
        desc: '`card` 为 AUI 追加的悬浮白卡（柔影 + 左对齐 + 相机 + 搜索按钮）。',
      },
      { name: 'hideCancel', type: 'boolean', default: 'false', desc: '隐藏右侧取消文案。' },
      { name: 'disabled', type: 'boolean', default: 'false', desc: '禁用，阻断所有交互事件。' },
      { name: 'maxlength', type: 'number | string', default: '-1', desc: '`-1`' },
      {
        name: 'placeholderLeft',
        type: 'boolean',
        default: 'false',
        desc: '占位符左对齐（默认居中）。',
      },
      { name: 'focus', type: 'boolean', default: 'false', desc: '挂载即聚焦。' },
      {
        name: 'focusWhenClear',
        type: 'boolean',
        default: 'false',
        desc: '清空后自动聚焦（uni 端为占位实现）。',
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
        desc: '卡片模式显示相机入口，点击触发 `camera` 事件。',
      },
      {
        name: 'searchBtnText',
        type: 'string',
        default: "'搜索'",
        desc: '卡片模式右侧搜索按钮文案，点击触发 `search`。',
      },
      {
        name: 'hideSearchBtn',
        type: 'boolean',
        default: 'false',
        desc: '隐藏卡片模式右侧搜索按钮与分割线。',
      },
    ],
  },
  ai: {
    badge: 'ai-description.md · 已内置',
    heading: '为 LLM 提供语义化组件契约',
    copy: 'Search 搜索框 携带 AI-Friendly 描述，由 @snui/cli 的 generateDocs() 与 generateLlmsTxt() 消费生成机器可读文档。',
    chip: "import { Search } from '@snui/uni';",
    chipCopy: "import { Search } from '@snui/uni';",
    stats: [
      { key: 'intent.action', value: 'sn-search', tone: 'accent' },
      { key: 'intent.end', value: 'uni', tone: 'cyan' },
      { key: 'unit', value: 'rpx', tone: 'ok' },
    ],
  },
  pager: {
    prev: { text: 'InputNumber', link: '/components/uni/input-number' },
    next: { text: 'Checkbox', link: '/components/uni/checkbox' },
  },
  toc: [
    { id: 'usage', text: '代码用法' },
    { id: 'demos', text: '案例 Demos' },
    { id: 'api', text: 'API 属性参考' },
    { id: 'ai-native', text: 'AI 原生集成' },
  ],
};
