/**
 * Checkbox 复选框（uni 端）组件详情页数据。
 *
 * Props 与默认值取自 sn-checkbox.vue 的 defineProps / withDefaults；
 * demo 取自该页原有的 <Demo> 块。未经验证的值一律不写。
 */
import type { SnDocPageData } from '../../../components/doc-page/types';

export const checkboxDocPage: SnDocPageData = {
  crumbs: [{ text: '文档首页', link: '/' }, { text: '录入组件 Form' }, { text: 'Checkbox 复选框' }],
  title: 'Checkbox 复选框',
  badges: [
    { label: 'Stable', tone: 'ok', icon: 'stable' },
    { label: 'uni-app x 移动端', tone: 'accent', icon: 'dual' },
    { label: 'AI-Token Ready', tone: 'warn', icon: 'ai' },
  ],
  description: [
    { t: 'text', s: '跨 uni-app x 多端的复选组件对：' },
    { t: 'code', s: 'sn-checkbox-group' },
    { t: 'text', s: '（父，持有数组 ' },
    { t: 'code', s: 'v-model' },
    { t: 'text', s: '）+ ' },
    { t: 'code', s: 'sn-checkbox' },
    { t: 'text', s: '（子，' },
    { t: 'code', s: 'name' },
    { t: 'text', s: ' 为标识）。easycom 自动注册（同目录下 ' },
    { t: 'code', s: 'sn-checkbox/' },
    { t: 'text', s: '），几何值使用 ' },
    { t: 'code', s: 'rpx' },
    { t: 'text', s: '，颜色全部走 ' },
    { t: 'code', s: '--sn-mp-*' },
    { t: 'text', s: ' token。' },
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
      href: 'https://github.com/hu-snail/snail-ui/tree/main/packages/uni/src/components/sn-checkbox',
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
    fileLabel: 'Checkbox 复选框.vue',
    meta: 'Vue 3 · <script setup>',
    code: `
<script setup lang="ts">
import { Checkbox } from '@snui/uni';
</script>

<template>
  <sn-checkbox />
</template>`,
  },
  demos: [
    {
      name: 'checkbox-mp-basic',
      title: '基础用法',
      blurb: 'sn-checkbox-group 数组 v-model + sn-checkbox name。',
    },
    {
      name: 'checkbox-mp-type',
      title: '形状（`type`：`circle` / `square` / `button` / `dot`）',
      blurb: '四种形状：circle / square / button / dot。button 选中为白底主题边 + 左上折角。',
    },
    {
      name: 'checkbox-mp-group-limits',
      title: '数量限制（min / max）',
      blurb: 'min/max 限制可选数量。',
    },
    {
      name: 'checkbox-mp-group-state',
      title: '组状态与半选',
      blurb: '整组 disabled / readonly；indeterminate 半选。',
    },
    {
      name: 'checkbox-mp-toggle-all',
      title: '全选 / 全不选（toggleAll）',
      blurb: 'toggleAll 通过 expose 调用，全选 / 全不选。',
    },
    {
      name: 'checkbox-mp-standalone',
      title: '独立用法与自定义取值',
      blurb: '独立 v-model 与 trueValue / falseValue。',
    },
    {
      name: 'checkbox-mp-colors',
      title: '选中颜色（checkedColor）',
      blurb: 'checkedColor / uncheckedColor。',
    },
    {
      name: 'checkbox-mp-placement',
      title: '布局与标签（placement / maxWidth）',
      blurb: 'size large、placement right；maxWidth + customLabelClass。',
    },
    {
      name: 'checkbox-mp-custom-style',
      title: '自定义样式',
      blurb: 'customClass / customStyle 落在组件节点上。',
    },
    {
      name: 'checkbox-mp-icon',
      title: '自定义图标（#icon 插槽）',
      blurb: '#icon 插槽内容替代内置圆形指示器，实心星选中 / 描边星未选中。',
    },
    {
      name: 'checkbox-mp-cell',
      title: '结合 Cell 使用',
      blurb: 'CellGroup 行内复选：左侧标题右侧勾选，整行可点，点勾不重复触发；circle / square 两种选择类型。',
    },
    {
      name: 'checkbox-mp-card',
      title: '卡片模式（variant="card"）',
      blurb: '整块可点选卡片，card 插槽自定义内容，选中为主题色描边 + 浅底 + 右上角精致折角。',
    },
    {
      name: 'checkbox-mp-indicator',
      title: '指示器位置与选中态',
      blurb: 'indicatorPlacement top-right / bottom-right / none；checkedStyle border / fill。',
    },
  ],
  props: {
    hint: [],
    rows: [
      { name: 'modelValue', type: 'SnCheckboxValue', default: 'false', desc: '绑定值。' },
      {
        name: 'name',
        type: 'SnCheckboxValue',
        default: "''",
        desc: 'Identity inside `sn-checkbox-group` (also the standalone value).',
      },
      { name: 'type', type: 'SnCheckboxType | undefined', default: 'undefined', desc: '类型。' },
      {
        name: 'checkedColor',
        type: 'string | undefined',
        default: 'undefined',
        desc: '选中颜色（CSS 颜色，内联覆盖）。',
      },
      {
        name: 'uncheckedColor',
        type: 'string | undefined',
        default: 'undefined',
        desc: '未选中颜色。',
      },
      { name: 'disabled', type: 'boolean | undefined', default: 'undefined', desc: '禁用当前项。' },
      { name: 'readonly', type: 'boolean | undefined', default: 'undefined', desc: '只读当前项。' },
      { name: 'indeterminate', type: 'boolean', default: 'false', desc: '半选状态。' },
      { name: 'trueValue', type: 'SnCheckboxValue', default: 'true', desc: '选中时取的值。' },
      { name: 'falseValue', type: 'SnCheckboxValue', default: 'false', desc: '未选中时取的值。' },
      { name: 'size', type: 'SnCheckboxSize', default: 'undefined', desc: '继承父级' },
      {
        name: 'placement',
        type: 'SnCheckboxPlacement | undefined',
        default: 'undefined',
        desc: "继承父级（`'left'`）",
      },
      {
        name: 'direction',
        type: 'SnCheckboxDirection | undefined',
        default: 'undefined',
        desc: "继承父级（`'vertical'`）",
      },
      {
        name: 'maxWidth',
        type: 'string',
        default: "''",
        desc: 'Max width of the label text (CSS length).',
      },
      {
        name: 'variant',
        type: `'default' | 'card' | 'icon'`,
        default: "inherits group (`'default'`)",
        desc: '**AUI additive.** 布局形态：默认内联指示器、card 可点选卡片（`card` 插槽自定义内容）、icon 图标块。',
      },
      {
        name: 'indicatorPlacement',
        type: `'leading' | 'trailing' | 'top-left' | 'top-right' | 'bottom-right' | 'none'`,
        default: 'derived from `placement` / variant',
        desc: '**AUI additive.** 指示器位置：行内 leading / trailing、卡片折角 top-left / top-right / bottom-right、none 隐藏。',
      },
      {
        name: 'checkedStyle',
        type: `'default' | 'border' | 'fill' | 'border-fill'`,
        default: "derived from variant（card/icon 为 `'border-fill'`）",
        desc: '**AUI additive.** 选中着色：主题描边 / 浅色填充 / 两者。',
      },
      {
        name: 'labelPlacement',
        type: `'marker-first' | 'label-first'`,
        default: "inherits group (`'marker-first'`)",
        desc: '**AUI additive.** 标签位置；label-first 把指示器推到另一端。',
      },
      {
        name: 'markerShape',
        type: `'base' | 'inverted' | 'check'`,
        default: "inherits group (`'base'`)",
        desc: '**AUI additive.** 行内指示器形态（inverted 反白盘、check 白勾盘）。',
      },
      {
        name: 'tickStyle',
        type: `'sharp' | 'rounded' | 'none'`,
        default: "inherits group (`'sharp'`)",
        desc: '**AUI additive.** 折角形状：sharp 直角三角（默认）、rounded 内角圆角翻页效果、none 无折角（仅描边 + 浅底的普通选中）。',
      },
      {
        name: 'customLabelClass',
        type: 'string',
        default: "''",
        desc: 'Class on the label text node.',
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
    badge: 'ai-description.md · 已内置',
    heading: '为 LLM 提供语义化组件契约',
    copy: 'Checkbox 复选框 携带 AI-Friendly 描述，由 @snui/cli 的 generateDocs() 与 generateLlmsTxt() 消费生成机器可读文档。',
    chip: "import { Checkbox } from '@snui/uni';",
    chipCopy: "import { Checkbox } from '@snui/uni';",
    stats: [
      { key: 'intent.action', value: 'sn-checkbox', tone: 'accent' },
      { key: 'intent.end', value: 'uni', tone: 'cyan' },
      { key: 'unit', value: 'rpx', tone: 'ok' },
    ],
  },
  pager: {
    prev: { text: 'Search', link: '/components/uni/search' },
    next: { text: 'Radio', link: '/components/uni/radio' },
  },
  toc: [
    { id: 'usage', text: '代码用法' },
    { id: 'demos', text: '案例 Demos' },
    { id: 'api', text: 'API 属性参考' },
    { id: 'ai-native', text: 'AI 原生集成' },
  ],
};
