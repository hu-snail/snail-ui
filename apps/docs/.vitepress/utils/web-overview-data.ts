/**
 * Web 端组件总览数据 —— 分类表与 config.ts `/components/web/` 侧边栏分组
 * 保持一致（新增组件时两侧同步）；组件元数据（双语标题、一句话描述）不在此
 * 手写，而是从 doc-pages 契约模块派生 —— 文档页改了描述，总览页自动跟随。
 */
import { demoNames } from './demo-loader';
import { COVER_DEMO_PREFERRED } from './cover-demo-preferred';
import type { Component } from 'vue';

/** doc-pages 模块派的 props 行（弹窗右侧调节面板的数据源）。 */
export interface WebOverviewPropRow {
  name: string;
  /** doc-pages 的原始 type 字符串（如 "'a' | 'b'" / 'boolean'）。 */
  type: string;
  default: string;
}

export interface WebOverviewItem {
  /** 文档页 slug（/components/web/<slug>）。 */
  slug: string;
  /** 英文名（如 Button）。 */
  en: string;
  /** 中文名（如 按钮）。 */
  zh: string;
  /** 一句话描述（中文，取自 doc-pages description 首句）。 */
  descZh: string;
  /** 一句话描述（英文，取自 en doc-pages description 首句）。 */
  descEn: string;
  /** 该组件的全部 demo（弹窗舞台的场景切换）。 */
  demos: { name: string; title: string; blurb: string }[];
  /** 可调 props 行（弹窗右侧面板）。 */
  props: WebOverviewPropRow[];
}

export interface WebOverviewGroup {
  /** 分组 key（过滤用）。 */
  key: string;
  /** 分组标题（中文）。 */
  labelZh: string;
  /** 分组标题（英文）。 */
  labelEn: string;
  items: WebOverviewItem[];
}

/**
 * 分组表 —— slug 顺序即 config.ts 侧边栏顺序。doc-pages 里缺模块的 slug
 * 会被跳过（派生阶段兜底），所以这里只维护「归类」这一层信息。
 */
const GROUP_TABLE: { key: string; labelZh: string; labelEn: string; slugs: string[] }[] = [
  {
    key: 'basic',
    labelZh: '基础组件',
    labelEn: 'Basic',
    slugs: [
      'button', 'divider', 'icon', 'text', 'avatar', 'tag', 'dropdown', 'popover',
      'popconfirm', 'popselect', 'avatar-group', 'link',
    ],
  },
  {
    key: 'form',
    labelZh: '表单组件',
    labelEn: 'Form',
    slugs: [
      'input', 'input-number', 'auto-complete', 'select', 'dynamic-input', 'dynamic-tags',
      'cascader', 'tree-select', 'time-picker', 'date-picker', 'color-picker', 'mention',
      'upload', 'checkbox', 'radio', 'switch', 'segment', 'slider', 'slider-bar', 'rate',
      'form', 'transfer', 'drag-sort',
    ],
  },
  {
    key: 'layout',
    labelZh: '布局组件',
    labelEn: 'Layout',
    slugs: ['card', 'grid', 'collapse', 'space', 'flex', 'layout', 'split', 'waterfall'],
  },
  {
    key: 'navigation',
    labelZh: '导航组件',
    labelEn: 'Navigation',
    slugs: [
      'menu', 'breadcrumb', 'tabs', 'steps', 'tooltip', 'affix', 'anchor', 'back-top',
      'floating-toc', 'float-button', 'pagination', 'page-header',
    ],
  },
  {
    key: 'feedback',
    labelZh: '反馈组件',
    labelEn: 'Feedback',
    slugs: [
      'alert', 'dialog', 'drawer', 'loading', 'skeleton', 'notification', 'loading-bar',
      'progress',
    ],
  },
  {
    key: 'display',
    labelZh: '数据展示',
    labelEn: 'Data Display',
    slugs: [
      'calendar', 'carousel', 'marquee', 'countdown', 'code', 'comment', 'data-table',
      'descriptions', 'empty', 'equation', 'image', 'video-preview', 'video-player', 'list',
      'log', 'number-animation', 'qr-code', 'statistic', 'table', 'thing', 'time', 'timeline',
      'tree', 'infinite-scroll', 'highlight', 'heatmap', 'watermark', 'ellipsis',
      'virtual-list',
    ],
  },
];

interface DocPageMeta {
  title: string;
  description?: { t: string; s: string }[];
  demos?: { name: string; title: string; blurb: string }[];
  props?: { rows?: { name: string; type: string; default: string }[] };
}

/** doc-pages 模块懒加载的 glob 句柄（eager，构建期收集）。 */
const zhModules = import.meta.glob<Record<string, unknown>>('./doc-pages/*.ts', { eager: true });
const enModules = import.meta.glob<Record<string, unknown>>('./doc-pages/en/*.ts', { eager: true });

/** 模块导出里挑出 SnDocPageData（带 title 的那个对象）。 */
function metaOf(mod: Record<string, unknown>): DocPageMeta | undefined {
  for (const value of Object.values(mod)) {
    if (value && typeof value === 'object' && 'title' in (value as DocPageMeta)) {
      return value as DocPageMeta;
    }
  }
  return undefined;
}

/** 'Button 按钮' → ['Button', '按钮']；纯英文（无中文段）时中文段回退英文名。
 * 尾部的端标记（' · Web' 等）一并剥掉。 */
function splitTitle(title: string): [string, string] {
  const cleaned = title.replace(/\s*·\s*Web\s*$/i, '').trim();
  const match = /^(.*?)\s*([\u4e00-\u9fff].*)$/.exec(cleaned);
  if (!match) return [cleaned, cleaned];
  const [, en = '', zh = ''] = match;
  return [en.trim(), zh.trim()];
}

/** 把 description 富文本段拼接成纯文本（code 段保留内容），再取第一句。 */
function firstSentence(page: DocPageMeta | undefined): string {
  const plain = (page?.description ?? [])
    .map((seg) => seg.s)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  const cut = plain.split(/(?<=[。.!?])\s*/)[0] ?? plain;
  return cut.length > 64 ? `${cut.slice(0, 64)}…` : cut;
}

function collect(modules: Record<string, Record<string, unknown>>): Map<string, DocPageMeta> {
  const map = new Map<string, DocPageMeta>();
  for (const [file, mod] of Object.entries(modules)) {
    // glob key 形如 './doc-pages/button.ts'（zh）/ './doc-pages/en/button.ts'（en），
    // 只取文件名作为 slug（GROUP_TABLE 里的 key 与侧边栏 slug 同名）。
    const slug = file.split('/').pop()?.replace(/\.ts$/, '') ?? '';
    const meta = metaOf(mod);
    if (slug && meta) map.set(slug, meta);
  }
  return map;
}

const zhMeta = collect(zhModules);
const enMeta = collect(enModules);

/** 派生分组（跳过 doc-pages 缺失的 slug）。 */
export const WEB_OVERVIEW_GROUPS: WebOverviewGroup[] = GROUP_TABLE.flatMap((group) => {
  const items = group.slugs.flatMap((slug) => {
    const zh = zhMeta.get(slug);
    if (!zh) return [];
    const en = enMeta.get(slug) ?? zh;
    const [enName, zhName] = splitTitle(zh.title);
    const [enNameEn] = splitTitle(en.title);
    return [{
      slug,
      en: enNameEn || enName,
      zh: zhName,
      descZh: firstSentence(zh),
      descEn: firstSentence(en),
      demos: (zh.demos ?? []).map((d) => ({ name: d.name, title: d.title, blurb: d.blurb })),
      // 只保留「干净的 prop 名」：'xxx (deprecated)' 等标注行不是可调 prop，
      // 且名字带括号/空格会在面板渲染时炸掉 setAttribute（非法属性名）。
      props: (zh.props?.rows ?? [])
        .filter((r) => /^[A-Za-z][A-Za-z0-9]*$/.test(r.name))
        .map((r) => ({ name: r.name, type: r.type, default: r.default })),
    }];
  });
  return items.length > 0 ? [{ key: group.key, labelZh: group.labelZh, labelEn: group.labelEn, items }] : [];
});

export const WEB_OVERVIEW_TOTAL = WEB_OVERVIEW_GROUPS.reduce(
  (sum, group) => sum + group.items.length,
  0,
);

/**
 * 可 live 实例化的组件白名单 —— 弹窗舞台直接 `<SnXxx v-bind=面板props>` 渲染。
 * 需要**必填复杂数据 props** 的组件（DataTable / Table / Tree 等）不在此列：
 * 缺 data/columns 时组件内部 computed 会崩，弹窗挂载中断 —— 这类组件走
 * demo 模式（场景 SFC 渲染）。判定标准：零 props 也能渲染出有意义的 UI。
 */
export const WEB_OVERVIEW_LIVE = new Set([
  'button', 'divider', 'icon', 'text', 'tag', 'avatar', 'avatar-group', 'link',
  'switch', 'checkbox', 'radio', 'slider', 'rate', 'input', 'input-number',
  'segment', 'alert', 'tag-check', 'spin', 'progress', 'circle',
]);

/** 精选磁贴（dawnuix 式渐变封面行）—— 手选四个门面组件。 */
export const WEB_OVERVIEW_FEATURED = ['button', 'input', 'dialog', 'data-table'] as const;

/**
 * 磁贴封面 demo 候选名 —— 磁贴封面用 `loadDemoComponent` 真实渲染一个
 * 基础 demo。demo 文件命名历史上不统一（`button-web-basic` vs
 * `input-basic`），所以每个 slug 给一组候选，按序取第一个存在的。
 * 没有候选命中的组件回退 monogram 字母封面。
 */
const DEMO_CANDIDATES: Record<string, string[]> = {
  button: ['button-web-basic', 'button-web'],
  divider: ['divider-web-basic', 'divider-web'],
  icon: ['icon-web-basic', 'icon-web'],
  text: ['text-web-basic', 'text-web'],
  avatar: ['avatar-web-basic'],
  tag: ['tag-web-basic'],
  dropdown: ['dropdown-web-basic'],
  popover: ['popover-web-basic'],
  popconfirm: ['popconfirm-web-basic'],
  popselect: ['popselect-web-basic'],
  'avatar-group': ['avatar-group-web-basic'],
  link: ['link-web-basic'],
  input: ['input-basic'],
  'input-number': ['input-number-web-basic', 'input-number-basic'],
  'auto-complete': ['auto-complete-web-basic', 'auto-complete-basic'],
  select: ['select-web-basic', 'select-basic'],
  'dynamic-input': ['dynamic-input-web-basic'],
  'dynamic-tags': ['dynamic-tags-web-basic'],
  cascader: ['cascader-web-basic'],
  'tree-select': ['tree-select-web-basic'],
  'time-picker': ['time-picker-web-basic', 'time-picker-basic'],
  'date-picker': ['date-picker-web-basic', 'date-picker-basic'],
  'color-picker': ['color-picker-web-basic'],
  mention: ['mention-web-basic'],
  upload: ['upload-web-basic', 'upload-basic'],
  checkbox: ['checkbox-web-basic'],
  radio: ['radio-web-basic'],
  switch: ['switch-web-basic'],
  segment: ['segment-web-basic'],
  slider: ['slider-web-basic'],
  'slider-bar': ['slider-bar-web-aurora'],
  rate: ['rate-web-basic'],
  form: ['form-web-basic', 'form-basic'],
  transfer: ['transfer-web-basic'],
  'drag-sort': ['drag-sort-web-basic'],
  card: ['card-web', 'card-web-basic'],
  grid: ['grid-web-basic'],
  collapse: ['collapse-web-basic'],
  space: ['space-web-basic'],
  flex: ['flex-web-basic'],
  layout: ['layout-web-basic'],
  split: ['split-web-basic'],
  waterfall: ['waterfall-web-basic'],
  menu: ['menu-web-basic'],
  breadcrumb: ['breadcrumb-web-basic'],
  tabs: ['tabs-web-basic'],
  steps: ['steps-web-basic'],
  tooltip: ['tooltip-web-basic'],
  affix: ['affix-web-basic'],
  anchor: ['anchor-web-basic'],
  'back-top': ['back-top-web-basic', 'backtop-web-basic'],
  'floating-toc': ['floating-toc-web-basic'],
  'float-button': ['float-button-web-basic'],
  pagination: ['pagination-web-basic'],
  'page-header': ['page-header-web-basic'],
  alert: ['alert-web-basic'],
  dialog: ['dialog-web-basic'],
  drawer: ['drawer-web-basic'],
  loading: ['loading-web-basic'],
  skeleton: ['skeleton-web-basic'],
  notification: ['notification-web-basic'],
  'loading-bar': ['loading-bar-web-basic'],
  progress: ['progress-web-basic'],
  calendar: ['calendar-web-basic'],
  carousel: ['carousel-web-basic'],
  marquee: ['marquee-web-basic'],
  countdown: ['countdown-web-basic'],
  code: ['code-web-basic'],
  comment: ['comment-web-basic'],
  'data-table': ['data-table-web-basic'],
  descriptions: ['descriptions-web-basic'],
  empty: ['empty-web-basic'],
  equation: ['equation-web-basic'],
  image: ['image-web-basic'],
  'video-preview': ['video-preview-web-basic'],
  'video-player': ['video-player-web-basic'],
  list: ['list-web-basic'],
  log: ['log-web-auto-bottom'],
  'number-animation': ['number-animation-web-basic'],
  'qr-code': ['qr-code-web-basic'],
  statistic: ['statistic-web-basic'],
  table: ['table-web-basic'],
  thing: ['thing-web-basic'],
  time: ['time-web-basic'],
  timeline: ['timeline-web-basic'],
  tree: ['tree-web-basic'],
  'infinite-scroll': ['infinite-scroll-web-basic'],
  highlight: ['highlight-web-basic'],
  heatmap: ['heatmap-web-basic'],
  watermark: ['watermark-web-basic'],
  ellipsis: ['ellipsis-web-basic'],
  'virtual-list': ['virtual-list-web-basic'],
};

/**
 * 解析组件的封面 demo 名：候选列表 × demo-loader 的双语解析规则
 * （en 站优先 demo-en 阴影，缺了回退中文 demo），返回第一个存在的；
 * 都不存在返回 undefined（磁贴回退 monogram）。
 */
export function coverDemoName(slug: string, isEn: boolean): string | undefined {
  void isEn; // demo-loader 内部做 en→zh 回退，这里只需存在性判断
  // 1) 生成表优先：gen-cover-demos.mjs 选出的「单实例特写」demo（一卡一组件）
  const preferred = COVER_DEMO_PREFERRED[slug];
  if (preferred && demoNames.has(preferred)) return preferred;
  // 2) 兜底：手维护的候选列表（新组件尚未重跑生成脚本时）
  for (const name of DEMO_CANDIDATES[slug] ?? []) {
    if (demoNames.has(name)) return name;
  }
  return undefined;
}
