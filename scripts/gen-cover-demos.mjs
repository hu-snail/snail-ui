/**
 * gen-cover-demos.mjs — 生成 apps/docs/.vitepress/utils/cover-demo-preferred.ts
 *
 * 扫描 apps/docs/.vitepress/demo/ 语料（跳过 uni `-mp` demo），统计每个 demo
 * 模板里 `<SnXxx` 标签数，为每个组件 slug 选出标签最少的 demo 作为总览磁贴
 * 封面（单实例特写，对齐 dawnuix components 页）。
 *
 * 手工覆盖：运行 `node scripts/gen-cover-demos.mjs --keep` 会保留现有文件里
 * 的 OVERRIDES 段（写在表尾的注释块），其他情况直接重生成。
 *
 * 用法：node scripts/gen-cover-demos.mjs
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DEMO_DIR = path.join(ROOT, 'apps/docs/.vitepress/demo');
const OUT = path.join(ROOT, 'apps/docs/.vitepress/utils/cover-demo-preferred.ts');

/** Overview 页用到的组件 slug 顺序（与 config.ts 侧边栏同源）。 */
const NEEDED = [
  'button', 'divider', 'icon', 'text', 'avatar', 'tag', 'dropdown', 'popover',
  'popconfirm', 'popselect', 'avatar-group', 'link',
  'input', 'input-number', 'auto-complete', 'select', 'dynamic-input',
  'dynamic-tags', 'cascader', 'tree-select', 'time-picker', 'date-picker',
  'color-picker', 'mention', 'upload', 'checkbox', 'radio', 'switch', 'segment',
  'slider', 'slider-bar', 'rate', 'form', 'transfer', 'drag-sort',
  'card', 'grid', 'collapse', 'space', 'flex', 'layout', 'split', 'waterfall',
  'menu', 'breadcrumb', 'tabs', 'steps', 'tooltip', 'affix', 'anchor',
  'back-top', 'floating-toc', 'float-button', 'pagination', 'page-header',
  'alert', 'dialog', 'drawer', 'loading', 'skeleton', 'notification',
  'loading-bar', 'progress',
  'calendar', 'carousel', 'marquee', 'countdown', 'code', 'comment',
  'data-table', 'descriptions', 'empty', 'equation', 'image', 'video-preview',
  'video-player', 'list', 'log', 'number-animation', 'qr-code', 'statistic',
  'table', 'thing', 'time', 'timeline', 'tree', 'infinite-scroll', 'highlight',
  'heatmap', 'watermark', 'ellipsis', 'virtual-list',
];

/** 人工修正：自动选择观感不佳时在此覆盖（demo 名不含 .vue）。 */
const OVERRIDES = {
  // input-align-right 对齐特写不如基础输入框直观
  input: 'input-basic',
  // avatar-lazy 是滚动加载场景；basic 是 4 头像一行，观感最稳
  avatar: 'avatar-web-basic',
  // tag-loading 是 spinner 特写；basic 是多色标签行（标签组件展示色彩是核心）
  tag: 'tag-web-loading',
  // alert-marquee 是滚动通知场景；用最少的 marquee（1 tag）单条
  alert: 'alert-web-marquee',
  // use-dialog 是 API 调用式；basic 是按钮 + DialogStage 触发场景
  dialog: 'dialog-web-basic',
  // loading-stroke 单 spinner 特写优于五个尺寸并排
  loading: 'loading-web-stroke',
  // button-variant 用 v-for 渲染整个变体矩阵；state 只有两枚按钮
  button: 'button-web-state',
};

// ---- scan ----
const files = readdirSync(DEMO_DIR).filter(
  (f) => f.endsWith('.vue') && !f.includes('-mp'),
);
const bySlug = new Map();
for (const f of files) {
  const src = readFileSync(path.join(DEMO_DIR, f), 'utf8');
  const tpl = src.slice(src.indexOf('<template>'));
  const tags = (tpl.match(/<Sn[A-Za-z]+/g) ?? []).length;
  let slug = f.replace(/-web.*\.vue$/, '').replace(/\.vue$/, '').replace(/-basic$/, '');
  // input-* 家族归一（input-number 等独立组件除外）
  if (slug.startsWith('input-') && slug !== 'input-number') slug = 'input';
  if (!bySlug.has(slug)) bySlug.set(slug, []);
  bySlug.get(slug).push({ name: f.replace(/\.vue$/, ''), tags });
}

// ---- pick ----
const lines = [];
let covered = 0;
for (const slug of NEEDED) {
  const override = OVERRIDES[slug];
  const candidates = (bySlug.get(slug) ?? []).slice().sort(
    (a, b) => a.tags - b.tags || a.name.localeCompare(b.name),
  );
  const picked = override ?? candidates[0]?.name;
  if (picked) {
    covered += 1;
    lines.push(`  '${slug}': '${picked}',`);
  } else {
    lines.push(`  // '${slug}': no demo found`);
  }
}

const out = `/**
 * 封面 demo 优先表 —— 由 scripts/gen-cover-demos.mjs 扫描 demo/ 语料生成：
 * 每个组件选「模板里 Sn* 标签最少」的 demo 作为总览磁贴封面（单实例特写，
 * 对齐 dawnuix components 页）。脚本内含人工 OVERRIDES 段，demo 文件增删后
 * 重跑 \`node scripts/gen-cover-demos.mjs\` 同步本表。
 * 本文件是生成产物，请勿手改。
 */

/** slug → 封面 demo 名（不含 .vue）。 */
export const COVER_DEMO_PREFERRED: Record<string, string> = {
${lines.join('\n')}
};
`;
writeFileSync(OUT, out);
console.log(`cover-demo-preferred.ts written: ${covered}/${NEEDED.length} covered`);
