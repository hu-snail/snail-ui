<script setup lang="ts">
// 首页 —— 组件目录（手写页面；目录数据由 scripts/gen-pages.mjs 生成到
// home-data.ts，含中英双字段）。
// 版式：页面根节点 sn-paging —— 品牌区（logo + 标题 + 风格包/语言/主题按钮）
// + 搜索框 + 分类 chips 固定在 #top 插槽（不随列表滚动、承担状态栏通栏，
// 头部铺主题色 radial 光斑弥散背景、chips 选中态同取主题色，见 haloStyle /
// chipActiveStyle），双列图标卡在默认插槽滚动（目录为静态数据，禁用下拉
// 刷新与加载更多；图标卡见 home-icons.ts）。
// 微信小程序：`--status-bar-height` 在 WXSS 中不存在，顶部用 sn-navbar
// （fixed + placeholder + safe-area-inset-top）占出状态栏 + 导航带；品牌行
// （logo + 标题）以负 margin 拉入导航带与系统胶囊平行，副标题 + 切换按钮
// 组成下方 meta 行（留在带内会撞胶囊）。H5 / App 不渲染占位，品牌行含副
// 标题保持原紧凑头部。
// 分类按分组标签合并（basic / basic-2 同为「基础组件」），点 chip 切换分组；
// 搜索时跨全部分组平铺结果。
// 磨砂玻璃：组件卡 / 搜索框 / chips 半透明底 + backdrop blur；浅色底色由
// inline 绑定提供（MP 页面样式选不到 shell 根的 dark 类，主题差异只能
// inline，见 cardStyle / searchStyle / chipStyleFor）。
import { computed, ref, watch } from 'vue';
import SnIcon from '@snui/uni-src/components/sn-icon/sn-icon.vue';
import SnNavbar from '@snui/uni-src/components/sn-navbar/sn-navbar.vue';
import SnPaging from '@snui/uni-src/components/sn-paging/sn-paging.vue';
import SnPopup from '@snui/uni-src/components/sn-popup/sn-popup.vue';
import {
  Check as CheckIcon,
  Search as SearchIcon,
  X as CloseIcon,
} from '@snui/uni-src/components/sn-icon/sn-icon-set';
import type { IconData } from '@snui/uni-src/components/sn-icon/sn-icon.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
import { getCapsuleMetrics } from '@snui/uni-src/utils/capsule';
import { useDemoUi } from '../../state/demo-ui';
import { HOME_GROUPS } from './home-data';
import type { DemoHomeComp } from './home-data';
import { homeIcon } from './home-icons';

const {
  lang,
  isDark,
  stylePack,
  stylePackLabel,
  stylePackOptions,
  t,
  toggleLang,
  toggleTheme,
  setStylePack,
  primaryColor,
} = useDemoUi();

/* ── 主题色工具：弥散头部 / chips 高亮从 primaryColor 现算字面色（渐变里的
 * var() 在 MP WXSS 与 uvue 内联样式不可靠，见 demo-ui primaryColor 注） ── */

/** 解析 #rrggbb / #rgb 为 rgb 三元组；非 hex 形态（rgba() 等）返回 null。 */
function parseHexColor(color: string): [number, number, number] | null {
  let hex = color.trim().replace('#', '');
  if (hex.length === 3) {
    // charAt 而非下标访问：与 uvue 端写法保持一致（两页同步维护）
    hex =
      hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2);
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

/** 主题色 + alpha → rgba()；非 hex 色原样返回（无透明度，仍可作渐变端点）。 */
function primaryAlpha(alpha: number): string {
  const rgb = parseHexColor(primaryColor.value);
  if (rgb === null) return primaryColor.value;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

/** 主题色向白混合（ratio = 白占比）→ 高光档。 */
function primaryTint(ratio: number): string {
  const rgb = parseHexColor(primaryColor.value);
  if (rgb === null) return primaryColor.value;
  const r = Math.round(rgb[0] + (255 - rgb[0]) * ratio);
  const g = Math.round(rgb[1] + (255 - rgb[1]) * ratio);
  const b = Math.round(rgb[2] + (255 - rgb[2]) * ratio);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * 弥散头部：主题色三层 radial 光斑（右上主光斑 + 左上辅光斑 + 顶部弱光斑），
 * 同色 alpha 逐档衰减到 0 形成弥散过渡；深色下整体提档补偿暗底。
 */
function haloBlob(cx: number, cy: number, rx: string, ry: string, alpha: number): string {
  return (
    `radial-gradient(${rx} ${ry} at ${cx}% ${cy}%, ` +
    `${primaryAlpha(alpha)} 0%, ${primaryAlpha(alpha * 0.45)} 40%, ` +
    `${primaryAlpha(alpha * 0.16)} 62%, ${primaryAlpha(0)} 80%)`
  );
}

/** 头部弥散背景（inline 绑定在 .home__top 的 backgroundImage 上）。 */
const haloStyle = computed<Record<string, string>>(() => {
  const k = isDark.value ? 1.6 : 1;
  return {
    backgroundImage: [
      haloBlob(88, 0, '110%', '85%', 0.3 * k),
      haloBlob(6, 2, '85%', '70%', 0.18 * k),
      haloBlob(48, 0, '55%', '45%', 0.1 * k),
    ].join(', '),
  };
});

/** 分类 chip 选中态：主题色渐变（→ 混白高光）+ 主题色投影。 */
const chipActiveStyle = computed<Record<string, string>>(() => ({
  backgroundImage: `linear-gradient(135deg, ${primaryColor.value} 0%, ${primaryTint(0.4)} 100%)`,
  boxShadow: `0 6rpx 16rpx ${primaryAlpha(0.28)}`,
}));

/**
 * 组件卡磨砂玻璃底（浅色）：灰白弥散渐变 + 半透明白，盖在画布与弥散头部
 * 上呈磨砂质感；深色走 --demo-card-bg 暗玻璃 inline 变量（demo-ui），留空。
 * MP 页面样式选不到 shell 根的 dark 类，主题差异只能 inline（与 haloStyle 同理）。
 */
const cardStyle = computed<Record<string, string>>(() =>
  isDark.value
    ? {}
    : {
        backgroundColor: 'rgba(255, 255, 255, 0)',
        backgroundImage:
          'linear-gradient(155deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.55) 48%, rgba(238, 243, 250, 0.62) 100%)',
      },
);

/** 搜索框磨砂透明底（浅色）；深色 --demo-search-bg 已是半透明，留空。 */
const searchStyle = computed<Record<string, string>>(() =>
  isDark.value ? {} : { backgroundColor: 'rgba(255, 255, 255, 0.45)' },
);

/**
 * MP 品牌行几何：直接取 sn-navbar 同源的胶囊度量（状态栏高 + 导航带高），
 * 绝对定位到导航带内、与系统胶囊垂直居中平行。不用「占位高度 + 负 margin」
 * 推算 —— 那依赖 placeholder 与 88rpx 行高的换算，跨端/跨基库易漂移。
 * H5 / App 无胶囊：度量全 0，返回空对象（走普通文档流）。
 */
const capsuleMetrics = getCapsuleMetrics();
const mpBarStyle: Record<string, string> =
  capsuleMetrics.statusBarHeight > 0
    ? { top: `${capsuleMetrics.statusBarHeight}px`, height: `${capsuleMetrics.navBarHeight}px` }
    : {};

/**
 * chip 样式：选中 → 主题色渐变；未选中浅色 → 磨砂透明白（盖在弥散头部上）；
 * 未选中深色 → --demo-chip-bg 已是半透明，留空。
 */
function chipStyleFor(index: number): Record<string, string> {
  if (index === activeIndex.value) return chipActiveStyle.value;
  return isDark.value ? {} : { backgroundColor: 'rgba(255, 255, 255, 0.42)' };
}

interface HomeComp extends DemoHomeComp {
  /** 当前语言下的组件名。 */
  name: string;
}

interface HomeCategory {
  /** 首个分组 key（合并后的稳定标识）。 */
  id: string;
  label: string;
  comps: HomeComp[];
}

const keyword = ref('');
/** 当前分类下标（chips 选中项）。 */
const activeIndex = ref(0);

/**
 * 分类：按分组标签合并——gen-pages 会把同一文档分组拆成 basic / basic-2
 * 两个 subPackage，标签相同，首页只应出现一个入口。
 */
const categories = computed<HomeCategory[]>(() => {
  const out: HomeCategory[] = [];
  for (const group of HOME_GROUPS) {
    const label = lang.value === 'en' ? group.labelEn : group.label;
    const comps: HomeComp[] = group.comps.map((comp) => ({
      ...comp,
      name: lang.value === 'en' ? comp.titleEn : comp.title,
    }));
    const merged = out.find((category) => category.label === label);
    if (merged !== undefined) {
      merged.comps.push(...comps);
    } else {
      out.push({ id: group.key, label, comps });
    }
  }
  return out;
});

const activeCategory = computed<HomeCategory | undefined>(
  () => categories.value[activeIndex.value],
);

const query = computed(() => keyword.value.trim().toLowerCase());
const isSearching = computed(() => query.value !== '');

/** 全量组件平铺（搜索池，中英名同时可搜）。 */
const allComps = computed<HomeComp[]>(() =>
  HOME_GROUPS.flatMap((group) =>
    group.comps.map((comp) => ({
      ...comp,
      name: lang.value === 'en' ? comp.titleEn : comp.title,
    })),
  ),
);

const results = computed<HomeComp[]>(() => {
  const q = query.value;
  if (q === '') return [];
  return allComps.value.filter(
    (comp) =>
      comp.title.toLowerCase().includes(q) ||
      comp.titleEn.toLowerCase().includes(q) ||
      comp.key.toLowerCase().includes(q) ||
      comp.desc.toLowerCase().includes(q),
  );
});

/** 当前展示的卡片：搜索中 → 结果；否则 → 选中分类。 */
const visibleComps = computed<HomeComp[]>(() =>
  isSearching.value ? results.value : (activeCategory.value?.comps ?? []),
);

const sectionTitle = computed(() =>
  isSearching.value ? t('搜索结果', 'Search results') : (activeCategory.value?.label ?? ''),
);

/* ── #top 品牌条与切换按钮（此前由 DemoPageShell brand 模式承担，随 sn-paging
 * #top 迁入首页 —— 固定头部必须位于分页容器内部才能不随列表滚动） ── */

// lucide.dev — ISC license（ Redistribution 说明见 sn-icon-set.ts 头注）
const GlobeIcon: IconData = {
  viewBox: '0 0 24 24',
  paths: [
    'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20',
    'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20',
    'M2 12h20',
  ],
};
const SunIcon: IconData = {
  viewBox: '0 0 24 24',
  paths: [
    'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
    'M12 2v2',
    'M12 20v2',
    'm4.93 4.93 1.41 1.41',
    'm17.66 17.66 1.41 1.41',
    'M2 12h2',
    'M20 12h2',
    'm6.34 17.66-1.41 1.41',
    'm19.07 4.93-1.41 1.41',
  ],
};
const MoonIcon: IconData = {
  viewBox: '0 0 24 24',
  paths: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
};
// 风格包按钮（调色板）。色点是 `h.01` + round linecap：sn-icon 只渲染 path，
// 不做 circle 元素。
const PaletteIcon: IconData = {
  viewBox: '0 0 24 24',
  paths: [
    'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z',
    'M13.5 6.5h.01',
    'M17.5 10.5h.01',
    'M8.5 7.5h.01',
    'M6.5 12.5h.01',
  ],
};

const langLabel = computed(() => t('切换语言', 'Switch language'));
const themeLabel = computed(() =>
  isDark.value ? t('切换到浅色', 'Switch to light') : t('切换到深色', 'Switch to dark'),
);

/* ── 风格包选择弹层（sn-popup 底部面板；替代 uni.showActionSheet —— 首页
 * 调色板按钮此前解构到未导出的 chooseStylePack，点击静默失效） ── */

/** 风格包选择弹层可见性。 */
const showStylePack = ref(false);
const stylePackTitle = computed(() => t('选择风格包', 'Style pack'));

function openStylePack(): void {
  showStylePack.value = true;
}

function pickStylePack(name: string): void {
  setStylePack(name);
  showStylePack.value = false;
}

/* ── sn-paging 数据流：目录是静态数据，查询即时以当前可见全集应答 ── */

/** sn-paging v-model 列表（query 应答 + 搜索/切类的直接同步共同驱动）。 */
const list = ref<HomeComp[]>([]);
const paging = ref<InstanceType<typeof SnPaging> | null>(null);

/** 静态目录：auto 首查即时应答并显式判停（无分页；刷新/翻页均已禁用）。 */
function onQuery(_pageNo: number, _pageSize: number): void {
  paging.value?.completeByNoMore(visibleComps.value, true);
}

// 搜索 / 切分类不走 query 状态机（逐键 reload 会闪 loading）：列表直接同步；
// no-more / 空态语义由首次 query 应答建立，空列表由 #empty 呈现无结果态。
watch(visibleComps, (comps) => {
  list.value = comps;
});

function scenesText(count: number): string {
  return t(`${count} 个场景`, `${count} demos`);
}

function resultCountText(count: number): string {
  return t(`${count} 个结果`, `${count} results`);
}

function pickCategory(index: number): void {
  activeIndex.value = index;
}

function open(comp: HomeComp): void {
  uni.navigateTo({ url: `/pages/${comp.group}/${comp.key}` });
}
</script>

<template>
  <DemoPageShell>
    <view class="home">
      <SnPaging
        ref="paging"
        v-model="list"
        :refresher-enabled="false"
        :load-more-enabled="false"
        @query="onQuery"
      >
        <!-- 图1区块（品牌 + 切换按钮 + 搜索 + 分类 chips）：固定区，不随列表滚动；
             弥散头部 = 主题色 radial 光斑随风格包/主题联动（haloStyle） -->
        <template #top>
          <view class="home__top" :style="haloStyle">
            <!-- 小程序：sn-navbar 占位（状态栏 + 胶囊导航带），品牌区从胶囊下方开始。
                 H5 / App 不占位，保留原来的紧凑头部。 -->
            <!-- #ifdef MP -->
            <SnNavbar
              fixed
              placeholder
              safe-area-inset-top
              custom-style="background-color: transparent;"
              :mp-capsule="false"
            />
            <!-- #endif -->
            <view class="home__bar" :style="mpBarStyle">
              <view class="home__brand">
                <!-- 文档站同源 logo（apps/docs/public/logo.webp 转 PNG，MP 兼容） -->
                <image class="home__brand-logo" src="/static/logo.png" mode="aspectFit" />
                <view class="home__brand-text">
                  <text class="home__brand-title">{{ t('snui 组件演示', 'snui Components') }}</text>
                  <!-- #ifndef MP -->
                  <text class="home__brand-sub">
                    {{ t('真实 uni 运行时 · H5 / 小程序', 'Real uni runtime · H5 / Mini Program') }}
                  </text>
                  <!-- #endif -->
                </view>
              </view>
              <!-- #ifndef MP -->
              <view class="home__actions">
                <view
                  class="home__btn"
                  role="button"
                  :aria-label="t('切换风格', 'Switch style pack')"
                  @tap="openStylePack"
                >
                  <SnIcon :icon="PaletteIcon" :size="16" />
                  <text v-if="stylePack !== 'default'" class="home__btn-text">
                    {{ stylePackLabel }}
                  </text>
                </view>
                <view class="home__btn" role="button" :aria-label="langLabel" @tap="toggleLang">
                  <SnIcon :icon="GlobeIcon" :size="16" />
                  <text class="home__btn-text">{{ lang === 'zh' ? 'EN' : '中' }}</text>
                </view>
                <view class="home__btn" role="button" :aria-label="themeLabel" @tap="toggleTheme">
                  <SnIcon :icon="isDark ? SunIcon : MoonIcon" :size="16" />
                </view>
              </view>
              <!-- #endif -->
            </view>

            <!-- #ifdef MP -->
            <!-- MP：品牌行拉入导航带与胶囊平行后，副标题 + 操作按钮单独成行
                 （操作按钮留在导航带会撞系统胶囊）。 -->
            <view class="home__meta">
              <text class="home__brand-sub home__meta-sub">
                {{ t('真实 uni 运行时 · H5 / 小程序', 'Real uni runtime · H5 / Mini Program') }}
              </text>
              <view class="home__actions">
                <view
                  class="home__btn"
                  role="button"
                  :aria-label="t('切换风格', 'Switch style pack')"
                  @tap="openStylePack"
                >
                  <SnIcon :icon="PaletteIcon" :size="16" />
                  <text v-if="stylePack !== 'default'" class="home__btn-text">
                    {{ stylePackLabel }}
                  </text>
                </view>
                <view class="home__btn" role="button" :aria-label="langLabel" @tap="toggleLang">
                  <SnIcon :icon="GlobeIcon" :size="16" />
                  <text class="home__btn-text">{{ lang === 'zh' ? 'EN' : '中' }}</text>
                </view>
                <view class="home__btn" role="button" :aria-label="themeLabel" @tap="toggleTheme">
                  <SnIcon :icon="isDark ? SunIcon : MoonIcon" :size="16" />
                </view>
              </view>
            </view>
            <!-- #endif -->

            <!-- 搜索框（磨砂透明） -->
            <view class="home__search" :style="searchStyle">
              <SnIcon class="home__search-icon" :icon="SearchIcon" :size="16" />
              <input
                v-model="keyword"
                class="home__search-input"
                type="text"
                confirm-type="search"
                :placeholder="t('搜索组件…', 'Search components…')"
                placeholder-style="color: var(--demo-text-3)"
              />
              <view
                v-if="keyword !== ''"
                class="home__search-clear"
                :aria-label="t('清除搜索', 'Clear search')"
                @tap="keyword = ''"
              >
                <SnIcon :icon="CloseIcon" :size="12" />
              </view>
            </view>

            <!-- 分类 chips（搜索时隐藏，结果跨分组） -->
            <scroll-view v-if="!isSearching" class="home__chips" scroll-x :show-scrollbar="false">
              <view class="home__chips-inner">
                <view
                  v-for="(category, index) in categories"
                  :key="category.id"
                  class="home__chip"
                  :class="{ 'home__chip--active': index === activeIndex }"
                  :style="chipStyleFor(index)"
                  @tap="pickCategory(index)"
                >
                  <text class="home__chip-text">{{ category.label }}</text>
                </view>
              </view>
            </scroll-view>
          </view>
        </template>

        <view class="home__list">
          <!-- 分组标题 / 结果数 -->
          <view class="home__section">
            <text class="home__section-title">{{ sectionTitle }}</text>
            <text v-if="isSearching" class="home__section-meta">{{
              resultCountText(results.length)
            }}</text>
          </view>

          <!-- 双列卡片 -->
          <view class="home__grid">
            <view
              v-for="comp in list"
              :key="`${comp.group}-${comp.key}`"
              class="home__card"
              :style="cardStyle"
              @tap="open(comp)"
            >
              <view class="home__card-head">
                <view class="home__badge">
                  <SnIcon :icon="homeIcon(comp.key, comp.group)" :size="20" />
                </view>
                <text class="home__count">{{ scenesText(comp.count) }}</text>
              </view>
              <text class="home__title">{{ comp.name }}</text>
              <text v-if="lang !== 'en' && comp.desc !== ''" class="home__desc">{{
                comp.desc
              }}</text>
            </view>
          </view>

          <view class="home__foot">
            <text class="home__foot-text">
              {{ t('snui · uni-app 端组件演示', 'snui · uni-app component demos') }}
            </text>
          </view>
        </view>

        <!-- 空列表（搜索无结果）：sn-paging 空态插槽 -->
        <template #empty>
          <text class="home__empty-text">{{ t('没有匹配的组件', 'No matching components') }}</text>
        </template>
      </SnPaging>

      <!-- 风格包选择：sn-popup 底部面板（closable + 点遮罩关闭 + 底部安全区） -->
      <SnPopup
        v-model="showStylePack"
        position="bottom"
        round
        closable
        safe-area-inset-bottom
        :z-index="99"
      >
        <view class="home__packs">
          <text class="home__packs-title">{{ stylePackTitle }}</text>
          <view
            v-for="option in stylePackOptions"
            :key="option.name"
            class="home__pack"
            :class="{ 'home__pack--active': option.name === stylePack }"
            role="button"
            :aria-label="option.label"
            @tap="pickStylePack(option.name)"
          >
            <view class="home__pack-info">
              <text class="home__pack-label">{{ option.label }}</text>
              <text v-if="option.description !== ''" class="home__pack-desc">
                {{ option.description }}
              </text>
            </view>
            <SnIcon
              v-if="option.name === stylePack"
              class="home__pack-check"
              :icon="CheckIcon"
              :size="16"
            />
          </view>
        </view>
      </SnPopup>
    </view>
  </DemoPageShell>
</template>

<style scoped>
.home {
  height: 100vh;
  animation: demo-fade-in 0.7s ease both;
}

/* ── #top 固定区：状态栏通栏 + 品牌条 + 搜索 + chips（不随列表滚动） ──── */
.home__top {
  /* relative：MP 品牌行绝对定位以本区为锚（见下方 MP 段） */
  position: relative;
  padding: 0 24rpx 0;
}

/* H5 / App 的紧凑头部：状态栏高度走运行时变量；MP 由 sn-navbar 占位。 */
/* #ifndef MP */
.home__top {
  padding-top: var(--status-bar-height, 0px);
}
/* #endif */

.home__bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  /* 页面左右 24rpx 之上再补 8rpx：与旧版全幅壳（32rpx）的品牌位对齐 */
  padding: 32rpx 8rpx 8rpx;
}

/* #ifdef MP */
/* MP：品牌行绝对定位到导航带内（top / height 由 mpBarStyle 以胶囊度量给出），
 * 与系统胶囊垂直居中平行；占位元素仍在文档流里占住导航带，副标题 + 切换
 * 按钮的 meta 行紧随其后（留在带内会撞胶囊）。 */
.home__bar {
  position: absolute;
  left: 24rpx;
  right: 24rpx;
  z-index: 11;
  padding: 0 8rpx;
}

.home__meta {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 8rpx 0;
}

.home__meta-sub {
  flex: 1;
  overflow: hidden;
  margin-top: 0;
  margin-right: 16rpx;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* #endif */

.home__brand {
  display: flex;
  flex-direction: row;
  align-items: center;
  min-width: 0;
}

/* 文档站同源 logo：330×200 透明底，行高对齐品牌双行文本 */
.home__brand-logo {
  width: 92rpx;
  height: 56rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
}

.home__brand-text {
  display: flex;
  flex-direction: column;
}

.home__brand-title {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--demo-title);
}

.home__brand-sub {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: var(--demo-text-3);
}

.home__actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
}

.home__btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  height: 64rpx;
  padding: 0 22rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-btn-bg);
  border: 1px solid var(--demo-btn-border);
  backdrop-filter: blur(16rpx);
  -webkit-backdrop-filter: blur(16rpx);
  color: var(--demo-title);
  transition: opacity 0.15s ease;
}

.home__btn:active {
  opacity: 0.7;
}

.home__btn-text {
  font-size: 24rpx;
  font-weight: 600;
}

/* ── 搜索框（磨砂透明：半透明白 + backdrop blur，盖在弥散头部上） ─────── */
.home__search {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14rpx;
  height: 84rpx;
  padding: 0 26rpx;
  margin: 8rpx 0 20rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-search-bg);
  border: 1px solid var(--demo-card-border);
  box-shadow: 0 10rpx 30rpx rgba(60, 52, 120, 0.07);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
}

.home__search-icon {
  color: var(--demo-text-3);
  flex-shrink: 0;
}

.home__search-input {
  flex: 1;
  height: 100%;
  font-size: 26rpx;
  color: var(--demo-title);
  background: transparent;
  border: none;
}

.home__search-clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38rpx;
  height: 38rpx;
  border-radius: 50%;
  background: var(--demo-chip-bg);
  color: var(--demo-text-3);
  flex-shrink: 0;
  flex-direction: row;
}

/* ── 分类 chips ───────────────────────────────────────────────────────── */
/* 横滚条布局与 sn-tabs / sn-table 同款：内层 flex + min-width: 100% 让内容
 * 撑开滚动宽度。不能用 inline-flex（uni-app x 布局引擎不支持，落回 flex 后
 * 容器恒为视口宽，溢出的 chips 不产生滚动区 → 横向滑不动）。
 * scroll-view 自身必须显式 flex-direction: row：uni-app x 的内容包装层跟随
 * 组件的 flex 方向（官方示例同款），列向默认会把内层钳在视口宽；uni-app H5
 * 的滚动层是块级盒，此声明无副作用。 */
.home__chips {
  width: 100%;
  flex-direction: row;
  margin-bottom: 6rpx;
}

.home__chips-inner {
  display: flex;
  flex-direction: row;
  align-items: center;
  min-width: 100%;
  box-sizing: border-box;
  padding: 4rpx 2rpx 10rpx;
}

.home__chip {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  padding: 0 30rpx;
  margin-right: 16rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-chip-bg);
  border: 1px solid var(--demo-chip-border);
  color: var(--demo-text);
  flex: 0 0 auto;
  transition: opacity 0.15s ease;
  backdrop-filter: blur(16rpx);
  -webkit-backdrop-filter: blur(16rpx);
}

.home__chip:active {
  opacity: 0.75;
}

.home__chip-text {
  font-size: 24rpx;
  line-height: 1;
  font-weight: 500;
}

/* 选中态底色/投影由 inline 主题色渐变承担（chipActiveStyle，随风格包/主题
 * 联动）；class 只负责描边隐藏与文字反白。 */
.home__chip--active {
  border-color: transparent;
}

.home__chip--active .home__chip-text {
  color: #ffffff;
  font-weight: 600;
}

/* ── 滚动列表（分组标题 / 卡片 / 页脚） ───────────────────────────────── */
.home__list {
  padding: 0 24rpx;
}

.home__section {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  justify-content: space-between;
  padding: 18rpx 6rpx 16rpx;
}

.home__section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--demo-title);
}

.home__section-meta {
  font-size: 22rpx;
  color: var(--demo-text-3);
}

/* ── 双列卡片 ─────────────────────────────────────────────────────────── */
.home__grid {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
}

.home__card {
  /* 容器 702rpx = 341*2 + 20 间距（首页左右各 24rpx padding）；固定 rpx
   * 宽度而非 calc(50% - 10rpx)，避开小程序端 calc 内 rpx 的历史兼容问题。 */
  width: 341rpx;
  box-sizing: border-box;
  padding: 26rpx 24rpx 28rpx;
  margin-bottom: 20rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-card-bg);
  border: 1px solid var(--demo-card-border);
  box-shadow: var(--demo-card-shadow);
  transition: transform 0.15s ease;
  /* 磨砂玻璃：浅色底由 inline cardStyle 提供灰白弥散渐变，blur 对画布取景 */
  backdrop-filter: blur(24rpx);
  -webkit-backdrop-filter: blur(24rpx);
}

.home__card:active {
  transform: scale(0.98);
}

.home__card-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.home__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-icon-bg);
  color: var(--demo-icon-fg);
  flex-direction: row;
}

.home__count {
  font-size: 20rpx;
  color: var(--demo-text-3);
}

.home__title {
  display: block;
  margin-top: 22rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: var(--demo-title);
}

.home__desc {
  display: -webkit-box;
  margin-top: 8rpx;
  /* 预留两行高度：同排卡片高度一致，不因描述长短参差 */
  min-height: 68rpx;
  font-size: 22rpx;
  line-height: 1.55;
  color: var(--demo-text);
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
}

/* ── 空态 / 页脚 ──────────────────────────────────────────────────────── */
/* 空态文案由 sn-paging #empty 呈现（外壳承担内边距与居中）。 */
.home__empty-text {
  font-size: 26rpx;
  color: var(--demo-text-3);
}

.home__foot {
  padding: 24rpx 0 60rpx;
  display: flex;
  justify-content: center;
  flex-direction: row;
}

.home__foot-text {
  font-size: 22rpx;
  color: var(--demo-text-3);
}

/* ── 风格包选择弹层（sn-popup 底部面板内容） ──────────────────────────── */
.home__packs {
  display: flex;
  flex-direction: column;
  padding: 12rpx 12rpx 24rpx;
}

.home__packs-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--demo-title);
  padding: 16rpx 20rpx 8rpx;
}

.home__pack {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  margin-top: 12rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-chip-bg);
  border: 1px solid var(--demo-chip-border);
  transition: opacity 0.15s ease;
}

.home__pack--active {
  background: var(--demo-icon-bg);
  border-color: rgba(124, 92, 252, 0.45);
}

.home__pack-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 16rpx;
}

.home__pack-label {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--demo-title);
}

.home__pack-desc {
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 1.5;
  color: var(--demo-text-3);
}

.home__pack-check {
  color: #7c5cfc;
  flex-shrink: 0;
}
</style>
