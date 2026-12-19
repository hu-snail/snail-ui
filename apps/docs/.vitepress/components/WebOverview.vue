<script setup lang="ts">
/**
 * WebOverview — Web 端组件总览页（dawnuix 式单列布局）。
 *
 * 顶部：搜索框 + SnSegment 分类条（全部组件 / 各分类，带计数滑块）；
 * 下方：大标题 + lede + 精选磁贴行 + 组件磁贴网格。
 * 磁贴封面用 `loadDemoComponent` **真实渲染**该组件的基础 demo
 * （coverDemoName 解析候选，无 demo 的组件回退 monogram 字母封面）。
 * 组件元数据从 doc-pages 契约模块派生（web-overview-data），分类归属与
 * config.ts 侧边栏同源维护。
 */
import { computed, ref } from 'vue';
import { useData } from 'vitepress';
import { Search } from 'lucide-vue-next';
import { SnIcon, SnInput, SnSegment } from '@snui/vue-web';
import { loadDemoComponent } from '../utils/demo-loader';
import {
  WEB_OVERVIEW_FEATURED,
  WEB_OVERVIEW_GROUPS,
  WEB_OVERVIEW_TOTAL,
  coverDemoName,
  type WebOverviewGroup,
  type WebOverviewItem,
} from '../utils/web-overview-data';

const { lang, isDark } = useData();
const isEn = computed(() => lang.value === 'en-US');

const t = computed(() =>
  isEn.value
    ? {
        title: 'Components',
        lede: 'Every component is ready to import. Open one for its API, tokens and AI patch boundary, then copy the demo into your page.',
        searchPlaceholder: 'Search components',
        allLabel: 'All',
        countSuffix: 'components',
        featuredKicker: 'Featured',
        empty: 'No matching components',
      }
    : {
        title: '组件',
        lede: '每一个都可以直接引入。点开组件查看 API、Token 与 AI patch boundary，复制示例放进你的页面。',
        searchPlaceholder: '搜索组件',
        allLabel: '全部',
        countSuffix: '个组件',
        featuredKicker: '精选',
        empty: '没有匹配的组件',
      },
);

/** 站点语言前缀：en locale 的文档在 /en/** 下。 */
const localePrefix = computed(() => (isEn.value ? '/en' : ''));
const itemHref = (slug: string): string => `${localePrefix.value}/components/web/${slug}`;

/* ── 过滤状态：搜索词 + 激活分组（all = 全部组件） ── */
const query = ref('');
const activeGroup = ref<string>('all');

/** SnSegment 选项：全部 + 各分类（label 带计数角标语义，aria 补全名）。 */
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

/** 精选磁贴（按固定顺序取 doc-pages 派生数据）。 */
const featured = computed(() =>
  WEB_OVERVIEW_FEATURED.flatMap((slug) => {
    const group = WEB_OVERVIEW_GROUPS.find((g) => g.items.some((i) => i.slug === slug));
    const item = group?.items.find((i) => i.slug === slug);
    return item && group ? [{ ...item, group }] : [];
  }),
);

const descOf = (item: WebOverviewItem): string => (isEn.value ? item.descEn : item.descZh);
const nameOf = (item: WebOverviewItem): string => (isEn.value ? item.en : item.zh);
const groupLabelOf = (group: WebOverviewGroup): string =>
  isEn.value ? group.labelEn : group.labelZh;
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

    <!-- 精选：渐变封面磁贴 -->
    <div class="sn-webov__featured">
      <span class="sn-webov__featured-kicker">★ {{ t.featuredKicker }}</span>
      <div class="sn-webov__featured-grid">
        <a
          v-for="(f, i) in featured"
          :key="f.slug"
          class="sn-webov__feat"
          :class="`sn-webov__feat--${i % 4}`"
          :href="itemHref(f.slug)"
        >
          <span class="sn-webov__feat-name">{{ nameOf(f) }}</span>
          <span class="sn-webov__feat-en">{{ f.en }}</span>
        </a>
      </div>
    </div>

    <p class="sn-webov__count">{{ shown.length }} {{ t.countSuffix }}</p>
    <div class="sn-webov__grid">
      <a v-for="item in shown" :key="item.slug" class="sn-webov__tile" :href="itemHref(item.slug)">
        <span class="sn-webov__tile-cover">
          <span class="sn-webov__tile-no">{{ tileNo(item) }}</span>
          <!-- 真实渲染的基础 demo（缩放铺进封面）；无 demo 时 monogram -->
          <ClientOnly v-if="coverOf(item)">
            <component :is="coverOf(item)" class="sn-webov__tile-demo" />
            <template #fallback>
              <span class="sn-webov__tile-mono">{{ monogram(item) }}</span>
            </template>
          </ClientOnly>
          <span v-else class="sn-webov__tile-mono">{{ monogram(item) }}</span>
        </span>
        <span class="sn-webov__tile-txt">
          <span class="sn-webov__tile-name">
            {{ nameOf(item) }}
            <small>{{ item.en }}</small>
          </span>
          <span class="sn-webov__tile-desc">{{ descOf(item) }}</span>
          <span class="sn-webov__tile-tag">{{ groupLabelOf(item.group) }}</span>
        </span>
      </a>
    </div>
    <p v-if="shown.length === 0" class="sn-webov__empty">{{ t.empty }}</p>
  </div>
</template>

<style scoped>
/* 设计 token 沿用首页 snh 语言（平铺近白底 / 暗色反转 / 1px 线框） */
.sn-webov {
  --snw-fg: #0d0d0d;
  --snw-fg2: #555555;
  --snw-fg3: #8a8a8a;
  --snw-line: #e7e7e7;
  --snw-line2: #d9d9d9;
  --snw-chip: #f1f1f1;
  --snw-accent: var(--vp-c-brand-1);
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
/* segment 选项内边距略收，label 里带计数 */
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

/* 精选行：渐变封面 */
.sn-webov__featured {
  margin-top: 34px;
}
.sn-webov__featured-kicker {
  display: block;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--snw-fg2);
}
.sn-webov__featured-grid {
  display: grid;
  /* auto-fill 保证每张卡 ≥150px，避免中文标题被挤成竖排。 */
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}
.sn-webov__feat {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 2px;
  height: 120px;
  padding: 14px 16px;
  border-radius: 14px;
  overflow: hidden;
  text-decoration: none;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
  transition:
    transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
    box-shadow 0.25s;
}
.sn-webov__feat:hover {
  transform: translateY(-3px);
  box-shadow:
    inset 0 0 0 1px rgb(0 0 0 / 0.12),
    0 14px 30px -18px rgb(0 0 0 / 0.45);
}
.sn-webov__feat--0 {
  background: linear-gradient(135deg, #ff9a9e, #fecfef 55%, #a18cd1);
}
.sn-webov__feat--1 {
  background: linear-gradient(135deg, #fbc2eb, #a6c1ee);
}
.sn-webov__feat--2 {
  background: linear-gradient(135deg, #84fab0, #8fd3f4);
}
.sn-webov__feat--3 {
  background: linear-gradient(135deg, #cfd9df, #e2ebf0);
}
.sn-webov__feat-name {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: #0d0d0d;
}
.sn-webov__feat-en {
  font-family: var(--snw-mono);
  font-size: 11.5px;
  color: rgb(13 13 13 / 0.6);
}

/* 计数行 */
.sn-webov__count {
  margin: 34px 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--snw-line);
  font-size: 14px;
  color: var(--snw-fg2);
}

/* ── 磁贴网格（dawnuix hp-tile 语言：暗色 radial 封面 + 真实 demo） ── */
.sn-webov__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(196px, 1fr));
  gap: 26px 16px;
}
.sn-webov__tile {
  min-width: 0;
  text-decoration: none;
  color: inherit;
}
.sn-webov__tile-cover {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 20 / 17;
  border-radius: 16px;
  overflow: hidden;
  background: radial-gradient(120% 90% at 50% 30%, #181818, #0d0d0d 70%);
  box-shadow: inset 0 0 0 1px #222;
  transition:
    box-shadow 0.25s,
    transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.sn-webov__tile:hover .sn-webov__tile-cover {
  box-shadow:
    inset 0 0 0 1px #4a4a4a,
    0 14px 30px -18px rgb(0 0 0 / 0.55);
  transform: translateY(-3px);
}
.sn-webov__tile-no {
  position: absolute;
  left: 12px;
  top: 10px;
  z-index: 2;
  font-family: var(--snw-mono);
  font-size: 11px;
  color: #6f6f6f;
}
/* 真实 demo 缩放铺进 160×136 舞台（参考站 hp-tile 的 --z 技巧） */
.sn-webov__tile-demo {
  width: 160px;
  height: 136px;
  display: grid;
  place-items: center;
  color: #eee;
  transform: scale(0.72);
  pointer-events: none;
}
.sn-webov__tile-demo :deep(.sn-input),
.sn-webov__tile-demo :deep(.sn-button),
.sn-webov__tile-demo :deep(.sn-select) {
  pointer-events: none;
}
.sn-webov__tile-mono {
  font-family: var(--snw-mono);
  font-size: 34px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: #ededed;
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
.sn-webov__tile-tag {
  align-self: flex-start;
  margin-top: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  color: var(--snw-fg2);
  box-shadow: inset 0 0 0 1px var(--snw-line2);
}
.sn-webov__empty {
  padding: 40px 0;
  text-align: center;
  font-size: 14px;
  color: var(--snw-fg3);
}

/* ── 响应式 ── */
@media (max-width: 960px) {
  .sn-webov__featured-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 620px) {
  .sn-webov__featured-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
