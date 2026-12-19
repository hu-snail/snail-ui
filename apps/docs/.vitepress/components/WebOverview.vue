<script setup lang="ts">
/**
 * WebOverview — Web 端组件总览页（dawnuix 式单列布局）。
 *
 * 顶部：搜索框 + SnSegment 分类条（全部组件 / 各分类，带计数滑块）；
 * 下方：大标题 + lede + 组件磁贴网格。
 * 磁贴封面用 `loadDemoComponent` **真实渲染且可交互**地展示该组件的基础
 * demo（coverDemoName 解析候选，无 demo 的组件回退 monogram 字母封面）；
 * 点击封面不跳转，**标题 / 查看文档链接**才进入文档页。
 * 组件元数据从 doc-pages 契约模块派生（web-overview-data），分类归属与
 * config.ts 侧边栏同源维护。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';
import { Search } from 'lucide-vue-next';
import { SnIcon, SnInput, SnSegment } from '@snui/vue-web';
import { loadDemoComponent } from '../utils/demo-loader';
import {
  WEB_OVERVIEW_GROUPS,
  WEB_OVERVIEW_TOTAL,
  coverDemoName,
  type WebOverviewGroup,
  type WebOverviewItem,
} from '../utils/web-overview-data';
import WebOverviewDialog from './WebOverviewDialog.vue';

/* ── 磁贴封面自适应缩放 ──
 * dawnuix 式：demo 以设计尺寸（DEMO_STAGE）创作，封面用 ResizeObserver
 * 逐卡测量内容盒，算出 zoom 系数写入 CSS 变量 —— demo 整体缩放铺满卡片，
 * 不溢出、不裁切，任何列宽下留白均匀。（shown 定义在下方，其 watch 在
 * script 尾部挂。） */
const DEMO_STAGE = { w: 240, h: 180, pad: 28 };
const tileCoverEls = new Map<string, HTMLElement>();
let coverObserver: ResizeObserver | null = null;

function fitCover(el: HTMLElement): void {
  const w = el.clientWidth - DEMO_STAGE.pad * 2;
  const h = el.clientHeight - DEMO_STAGE.pad * 2;
  if (w <= 0 || h <= 0) return;
  const z = Math.min(w / DEMO_STAGE.w, h / DEMO_STAGE.h, 1.6);
  el.style.setProperty('--snw-z', String(Math.max(z, 0.4)));
}

function observeCovers(): void {
  coverObserver?.disconnect();
  if (typeof ResizeObserver === 'undefined') return;
  coverObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      fitCover(entry.target as HTMLElement);
    }
  });
  for (const el of tileCoverEls.values()) coverObserver.observe(el);
}

function registerCover(slug: string, el: unknown): void {
  if (el instanceof HTMLElement) {
    tileCoverEls.set(slug, el);
    fitCover(el);
    coverObserver?.observe(el);
  } else {
    tileCoverEls.delete(slug);
  }
}

/** 封面内 demo 点击不冒泡到磁贴（demo 本身保持可交互）。 */
function stopDemoEvent(event: Event): void {
  event.stopPropagation();
}

const { lang, isDark } = useData();
const isEn = computed(() => lang.value === 'en-US');

const t = computed(() =>
  isEn.value
    ? {
        title: 'Components',
        lede: 'Every tile below is live — type, toggle and drag right on the tile. Open a component for its API, tokens and AI patch boundary.',
        searchPlaceholder: 'Search components',
        allLabel: 'All',
        countSuffix: 'components',
        openDoc: 'Open docs',
        play: 'Try',
        empty: 'No matching components',
      }
    : {
        title: '组件',
        lede: '每一块磁贴都是活组件 —— 可以直接在磁贴里输入、切换、拖拽。点开组件查看 API、Token 与 AI patch boundary。',
        searchPlaceholder: '搜索组件',
        allLabel: '全部',
        countSuffix: '个组件',
        openDoc: '查看文档',
        play: '试玩',
        empty: '没有匹配的组件',
      },
);

/** 站点语言前缀：en locale 的文档在 /en/** 下。 */
const localePrefix = computed(() => (isEn.value ? '/en' : ''));
const itemHref = (slug: string): string => `${localePrefix.value}/components/web/${slug}`;

/* ── 过滤状态：搜索词 + 激活分组（all = 全部组件） ── */
const query = ref('');
const activeGroup = ref<string>('all');

/** SnSegment 选项：全部 + 各分类（label 带计数）。 */
const segmentOptions = computed(() => [
  { value: 'all', label: `${t.value.allLabel} ${WEB_OVERVIEW_TOTAL}`, ariaLabel: t.value.allLabel },
  ...WEB_OVERVIEW_GROUPS.map((group) => ({
    value: group.key,
    label: `${isEn.value ? group.labelEn : group.labelZh} ${group.items.length}`,
    ariaLabel: isEn.value ? group.labelEn : group.labelZh,
  })),
]);

const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  const groups =
    activeGroup.value === 'all'
      ? WEB_OVERVIEW_GROUPS
      : WEB_OVERVIEW_GROUPS.filter((g) => g.key === activeGroup.value);
  return groups.flatMap((group) =>
    group.items
      .filter(
        (item) =>
          q === '' ||
          item.zh.includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.slug.includes(q),
      )
      .map((item) => ({ ...item, group })),
  );
});

/** 组内序号（磁贴角标 01 · 12）。 */
function tileNo(item: WebOverviewItem & { group: WebOverviewGroup }): string {
  const idx = item.group.items.findIndex((i) => i.slug === item.slug) + 1;
  const pad = Math.max(2, String(item.group.items.length).length);
  return `${String(idx).padStart(pad, '0')} · ${String(item.group.items.length).padStart(pad, '0')}`;
}

/** 英文名首字母缩写（Button→B、DataTable→DT），monogram 兜底封面。 */
function monogram(item: WebOverviewItem): string {
  const caps = item.en.match(/[A-Z]/g)?.join('') ?? '';
  return caps || item.en.slice(0, 2).toUpperCase();
}

/** 磁贴封面 demo 组件（无 demo 的组件为 undefined → monogram）。 */
const coverOf = (item: WebOverviewItem): ReturnType<typeof loadDemoComponent> | undefined =>
  coverDemoName(item.slug, isEn.value) !== undefined
    ? loadDemoComponent(coverDemoName(item.slug, isEn.value) as string, isEn.value)
    : undefined;

const descOf = (item: WebOverviewItem): string => (isEn.value ? item.descEn : item.descZh);
const nameOf = (item: WebOverviewItem): string => (isEn.value ? item.en : item.zh);
const groupLabelOf = (group: WebOverviewGroup): string =>
  isEn.value ? group.labelEn : group.labelZh;

/* ── 试玩弹窗：当前组件 + 同列表（← → 切换走 shown 顺序） ── */
type ShownItem = WebOverviewItem & { group: WebOverviewGroup };
const dialogItem = ref<ShownItem | null>(null);
function openDialog(item: ShownItem): void {
  dialogItem.value = item;
}
function stepDialog(delta: 1 | -1): void {
  if (!dialogItem.value) return;
  const idx = shown.value.findIndex((i) => i.slug === dialogItem.value?.slug);
  if (idx === -1) return;
  const next = shown.value[(idx + delta + shown.value.length) % shown.value.length];
  if (next) dialogItem.value = next;
}

/* 磁贴集随过滤/搜索变化：DOM 更新后重挂观察器；卸载时清理 */
watch(shown, () => {
  void Promise.resolve().then(observeCovers);
});
onMounted(observeCovers);
onBeforeUnmount(() => {
  coverObserver?.disconnect();
  coverObserver = null;
  tileCoverEls.clear();
});
</script>

<template>
  <div class="sn-webov" :class="{ 'sn-webov--dark': isDark }">
    <!-- ── 顶部：搜索 + SnSegment 分类条 ── -->
    <div class="sn-webov__bar">
      <div class="sn-webov__search">
        <SnIcon class="sn-webov__search-icon" :icon="Search" :size="14" />
        <SnInput v-model="query" :placeholder="t.searchPlaceholder" clearable />
      </div>
      <SnSegment
        class="sn-webov__seg"
        size="md"
        :options="segmentOptions"
        :model-value="activeGroup"
        :aria-label="t.allLabel"
        @update:model-value="(v) => (activeGroup = String(v))"
      />
    </div>

    <!-- ── 标题 + lede ── -->
    <h1 class="sn-webov__title">{{ t.title }}</h1>
    <p class="sn-webov__lede">{{ t.lede }}</p>

    <p class="sn-webov__count">{{ shown.length }} {{ t.countSuffix }}</p>
    <div class="sn-webov__grid">
      <div v-for="item in shown" :key="item.slug" class="sn-webov__tile">
        <!-- 封面：点击空白处打开试玩弹窗；内嵌 demo 保持可交互（事件不冒泡） -->
        <div
          :ref="(el) => registerCover(item.slug, el)"
          class="sn-webov__tile-cover"
          role="button"
          :aria-label="`${t.play} ${nameOf(item)}`"
          @click="openDialog(item)"
        >
          <span class="sn-webov__tile-no">{{ tileNo(item) }}</span>
          <!-- 真实渲染的单个场景 demo（自动缩放铺满，可交互）；无 demo 时 monogram -->
          <ClientOnly v-if="coverOf(item)">
            <div
              class="sn-webov__tile-demo"
              @click.capture="stopDemoEvent"
              @keydown.capture="stopDemoEvent"
              @pointerdown.capture="stopDemoEvent"
            >
              <component :is="coverOf(item)" />
            </div>
            <template #fallback>
              <span class="sn-webov__tile-mono">{{ monogram(item) }}</span>
            </template>
          </ClientOnly>
          <span v-else class="sn-webov__tile-mono">{{ monogram(item) }}</span>
        </div>
        <div class="sn-webov__tile-txt">
          <a class="sn-webov__tile-name" :href="itemHref(item.slug)">
            {{ nameOf(item) }}
            <small>{{ item.en }}</small>
          </a>
          <span class="sn-webov__tile-desc">{{ descOf(item) }}</span>
          <span class="sn-webov__tile-meta">
            <span class="sn-webov__tile-tag">{{ groupLabelOf(item.group) }}</span>
            <a class="sn-webov__tile-more" :href="itemHref(item.slug)">
              {{ t.openDoc }} →
            </a>
          </span>
        </div>
      </div>
    </div>
    <p v-if="shown.length === 0" class="sn-webov__empty">{{ t.empty }}</p>

    <!-- 组件试玩弹窗：由父级条件挂载（整个组件进/出 DOM），
         避开 Suspense 管线下子组件内部条件渲染不提交的问题 -->
    <WebOverviewDialog
      v-if="dialogItem"
      :item="dialogItem"
      :list="shown"
      :is-dark="isDark"
      @close="dialogItem = null"
      @step="stepDialog"
    />
  </div>
</template>

<style scoped>
/* 设计 token 沿用首页 snh 语言（平铺底 / 深浅跟随站点 / 1px 线框） */
.sn-webov {
  --snw-fg: #0d0d0d;
  --snw-fg2: #555555;
  --snw-fg3: #8a8a8a;
  --snw-line: #e7e7e7;
  --snw-line2: #d9d9d9;
  --snw-chip: #f1f1f1;
  --snw-cover: radial-gradient(120% 90% at 50% 30%, #ffffff, var(--snw-chip) 70%);
  --snw-cover-line: var(--snw-line);
  --snw-cover-no: var(--snw-fg3);
  --snw-cover-mono: var(--snw-fg);
  --snw-mono: var(--vp-font-family-mono, ui-monospace, 'SF Mono', Menlo, Consolas, monospace);
  font-family: var(--vp-font-family-base);
  width: 100%;
  padding: 8px 0 72px;
  color: var(--snw-fg);
}
.sn-webov--dark {
  --snw-fg: #f2f2f2;
  --snw-fg2: #a6a6a6;
  --snw-fg3: #6e6e6e;
  --snw-line: #1f1f1f;
  --snw-line2: #2c2c2c;
  --snw-chip: #181818;
  --snw-cover: radial-gradient(120% 90% at 50% 30%, #181818, #0d0d0d 70%);
  --snw-cover-line: #222;
  --snw-cover-no: #6f6f6f;
  --snw-cover-mono: #ededed;
}

/* VitePress 的 .vp-doc a 给所有站内链接加下划线（hover 展开下划线 + 扩大
 * 点击区）；总览页自己的链接一律无下划线 —— 用 :hover 同精度规则压掉。 */
.sn-webov a,
.sn-webov a:hover,
.sn-webov a:focus,
.sn-webov a::before {
  text-decoration: none;
}

/* ── 顶部 bar：搜索 + 分类 segment 同行，窄屏折行 ── */
.sn-webov__bar {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.sn-webov__search {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 220px;
  max-width: 340px;
  padding: 0 10px;
  border: 1px solid var(--snw-line2);
  border-radius: 12px;
  background: var(--vp-c-bg, #fff);
}
.sn-webov__search :deep(.sn-input) {
  flex: 1;
  min-width: 0;
}
.sn-webov__search :deep(.sn-input .sn-input__inner, .sn-input__field) {
  background: transparent;
  border: none;
  box-shadow: none;
}
.sn-webov__search-icon {
  flex: none;
  color: var(--snw-fg3);
}
.sn-webov__seg :deep(.sn-segment__item) {
  padding: 0 12px;
}
.sn-webov__seg {
  flex: none;
  max-width: 100%;
  overflow-x: auto;
}

/* ── 标题 + lede ── */
.sn-webov__title {
  margin: 40px 0 0;
  font-size: clamp(40px, 5vw, 56px);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
.sn-webov__lede {
  max-width: 620px;
  margin: 16px 0 0;
  font-size: 16px;
  line-height: 1.7;
  color: var(--snw-fg2);
}

/* 计数行 */
.sn-webov__count {
  margin: 34px 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--snw-line);
  font-size: 14px;
  color: var(--snw-fg2);
}

/* ── 磁贴网格（dawnuix hp-tile 语言：封面深浅跟随主题 + 真实可交互 demo） ── */
.sn-webov__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(196px, 1fr));
  gap: 26px 16px;
}
.sn-webov__tile {
  min-width: 0;
}
.sn-webov__tile-cover {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 20 / 17;
  border: 0;
  padding: 0;
  cursor: pointer;
  font: inherit;
  border-radius: 16px;
  overflow: hidden;
  background: var(--snw-cover);
  box-shadow: inset 0 0 0 1px var(--snw-cover-line);
  transition:
    box-shadow 0.25s,
    transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sn-webov__tile:hover .sn-webov__tile-cover {
  box-shadow: inset 0 0 0 1px var(--snw-fg3);
  transform: translateY(-3px);
}
.sn-webov__tile-no {
  position: absolute;
  left: 12px;
  top: 10px;
  z-index: 2;
  font-family: var(--snw-mono);
  font-size: 11px;
  color: var(--snw-cover-no);
  pointer-events: none;
}
/* 真实 demo 以设计尺寸创作，经 --snw-z（ResizeObserver 逐卡计算）整体
 * 缩放铺满封面；demo 内部保持可交互，交互事件不冒泡开弹窗。 */
.sn-webov__tile-demo {
  width: 240px;
  height: 180px;
  display: grid;
  place-items: center;
  zoom: var(--snw-z, 0.7);
}
.sn-webov__tile-mono {
  font-family: var(--snw-mono);
  font-size: 34px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--snw-cover-mono);
  opacity: 0.9;
}
.sn-webov__tile-txt {
  display: flex;
  flex-direction: column;
  padding: 12px 2px 0;
}
.sn-webov__tile-name {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--snw-fg);
}
.sn-webov__tile-name small {
  font-size: 12.5px;
  font-weight: 400;
  color: var(--snw-fg3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sn-webov__tile-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 5px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--snw-fg2);
}
.sn-webov__tile-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
}
.sn-webov__tile-tag {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  color: var(--snw-fg2);
  box-shadow: inset 0 0 0 1px var(--snw-line2);
}
.sn-webov__tile-more {
  font-size: 12.5px;
  color: var(--snw-fg2);
  white-space: nowrap;
  transition: color 0.15s;
}
.sn-webov__tile-more:hover {
  color: var(--snw-fg);
}
.sn-webov__empty {
  padding: 40px 0;
  text-align: center;
  font-size: 14px;
  color: var(--snw-fg3);
}

/* ── 响应式 ── */
@media (max-width: 960px) {
  .sn-webov__grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }
}
</style>
