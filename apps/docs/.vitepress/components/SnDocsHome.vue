<script setup lang="ts">
/**
 * SnDocsHome — 首页（dawnuix 式极简改版）。
 *
 * 结构（Hero → 场景 → 设计原则 → 布局 → 图表）：
 *   1. Hero —— 平铺近白底画布上的大标题（中文主行 + 英文手写体次行）+
 *      副标题 + 双 CTA + 「风格切换」胶囊（官方 Style Pack：Default / iOS /
 *      Doodle / Dark），尾部接一条 1px 分隔的 stats 数据条。
 *      视觉语言参考 dawnuix：单强调色、紧凑字距、虚线边轨、1px 线框卡。
 *   2. 场景案例 —— 端切换胶囊 + 中性预览卡瀑布流 / uni 模板。
 *   3. 设计原则 —— 1px 折叠线框 cards4（Schema First / 双端同源 /
 *      Token 驱动 / AI 可编辑）。
 *   4. 中后台布局 —— admin-layout 真壳案例，**切换胶囊**（side / top /
 *      mix / dual）只换当前渲染的那一个壳（LayoutShowcase）。
 *   5. 图表画廊 —— 各类型一张卡（折线 / 面积 / 柱状 / 堆叠 / 环形 /
 *      仪表盘），与 /echarts 文档共用 registry 管线，主题自动跟随。
 */
import { computed, ref } from 'vue';
import { useData, useRouter } from 'vitepress';
import { ArrowRight } from 'lucide-vue-next';
import { SnButton, SnConfigProvider, SnIcon, SnSegment, SnWaterfall } from '@snui/vue-web';
import { snCssVars } from '@snui/tokens';
import { allPacks, getPack } from '@snui/style-packs';
import {
  caseIndexLabels,
  caseText as caseTextOf,
  HOME_CASE_GROUPS,
  homeCases,
  type HomeCaseFilter,
  type HomeCaseId,
} from '../utils/home-cases';
import { uniTemplates } from '../utils/home-uni-templates';
import SnHomeCaseCard from './SnHomeCaseCard.vue';
import SnHomeCaseDemo from './SnHomeCaseDemo.vue';
import SnHomeUniTemplate from './SnHomeUniTemplate.vue';
import LayoutShowcase from './LayoutShowcase.vue';
import HomeChartCard from './HomeChartCard.vue';

/** Hero / 区块文案双语 —— 跟随站点语言（root=zh / /en/=en）。 */
const { lang, isDark } = useData();
const isEn = computed(() => lang.value === 'en-US');
const homeLocale = computed(() => (isEn.value ? 'en' : 'zh') as 'en' | 'zh');
const t = computed(() =>
  isEn.value
    ? {
        subtitle:
          'The cross-end UI component library & design-system foundation for AI-Native. Try the demos, then take the components with you.',
        tablistLabel: 'Choose an end',
        ctaStart: 'Get Started',
        ctaComponents: 'Browse Components',
        showcaseKicker: 'Showcases',
        showcaseTitle: 'Real scenarios, composed from live components',
        showcaseHint:
          'AI reasoning, prompt orchestration, image generation, forms & data, media & interaction',
        seeAllComponents: 'See all components',
        whyKicker: "How it's built",
        whyTitle: 'A foundation built for the AI era',
        principles: [
          {
            title: 'Schema First',
            desc: 'The schema is the single source of truth: Zod validation, normalization, then render. Humans and AI share the same contract.',
          },
          {
            title: 'One codebase, two ends',
            desc: 'Web and Uni share Protocol, Runtime and Tokens; platform gaps degrade through explicit capabilities, never by copy-paste.',
          },
          {
            title: 'Token-driven',
            desc: 'Primitive → semantic → component tokens, layered like the framework itself. Style packs restyle the whole site with one click.',
          },
          {
            title: 'Editable by AI',
            desc: 'Every component ships its AI patch boundary, so assistants modify UI through validated JSON patches — not full rewrites.',
          },
        ],
        layoutKicker: 'Admin layouts',
        layoutTitle: 'Admin layouts, real shells',
        layoutHint: 'Pick a shape — the shell below is the live admin-layout package.',
        layoutDocs: 'admin-layout docs',
        chartsKicker: 'Charts',
        chartsTitle: 'Charts for every question',
        chartsHint: 'Line, area, bar, pie, gauge — themed by your tokens, dark-mode aware.',
        chartsMore: 'All chart types',
        styleLabel: 'Theme style',
        stats: [
          { value: '190+', label: 'components' },
          { value: '2', label: 'ends · Web & Uni' },
          { value: '4', label: 'official style packs' },
          { value: '14', label: 'chart cases' },
        ],
      }
    : {
        subtitle: '面向 AI-Native 的跨端 UI 组件库与设计系统基础。点开体验真实组件，需要时直接带走。',
        tablistLabel: '选择端',
        ctaStart: '开始使用',
        ctaComponents: '查看组件',
        showcaseKicker: '场景案例',
        showcaseTitle: '真实组件，组合出的真实场景',
        showcaseHint: 'AI 对话推理 / Prompt 编排 / 图像生成、核心表单与数据、媒体与交互',
        seeAllComponents: '查看全部组件',
        whyKicker: '设计原则',
        whyTitle: '为 AI 时代而生的底座',
        principles: [
          {
            title: 'Schema First',
            desc: 'Schema 是唯一事实源：Zod 校验 → 归一化 → 渲染。人与 AI 共用同一份契约，不需要第二套描述。',
          },
          {
            title: '双端同源',
            desc: 'Web 与 Uni 共享 Protocol / Runtime / Token，平台差异走显式 Capability 降级，而不是复制粘贴。',
          },
          {
            title: 'Token 驱动',
            desc: 'Primitive → Semantic → Component 三层 Token，与框架本身同一套层级。风格包一键换肤，全站生效。',
          },
          {
            title: 'AI 可编辑',
            desc: '每个组件自带 AI patch boundary：助手通过校验过的 JSON Patch 增量修改界面，而不是整页重写。',
          },
        ],
        layoutKicker: '中后台布局',
        layoutTitle: '中后台布局 · 真壳案例',
        layoutHint: '选一个形态 —— 下面就是 @snui/admin-layout 的活体壳。',
        layoutDocs: 'admin-layout 文档',
        chartsKicker: '图表',
        chartsTitle: '回答每种问题的图表',
        chartsHint: '折线 / 面积 / 柱状 / 饼图 / 仪表盘 —— 跟随你的 Token，自动适配暗色。',
        chartsMore: '全部图表类型',
        styleLabel: '主题风格',
        stats: [
          { value: '190+', label: '个组件' },
          { value: '2', label: '端 · Web / Uni' },
          { value: '4', label: '官方风格包' },
          { value: '14', label: '图表案例' },
        ],
      },
);

const router = useRouter();

/** Hero 端切换：Web / Uni。决定双 CTA 的落点（uni 面向移动端文档）。 */
type HomeEnd = 'web' | 'uni';
const activeEnd = ref<HomeEnd>('web');
/** 胶囊选项：内容即端名（中英文案一致）。 */
const endOptions = [
  { value: 'web' as const, label: 'Web' },
  { value: 'uni' as const, label: 'Uni' },
];
/**
 * 场景案例筛选 —— 4 个胶囊（全部 / AI 原生 / 核心表单与数据 / 媒体与交互）。
 * 只过滤不重排：卡头编号由注册表派生（home-cases.ts `caseIndexLabels`），
 * 因此切换筛选时每张卡的编号保持稳定。
 */
const activeCaseFilter = ref<HomeCaseFilter>('all');

/** 各分组的卡数（胶囊角标）。 */
const caseGroupCounts = computed(() => {
  const counts = { all: homeCases.length } as Record<HomeCaseFilter, number>;
  for (const g of HOME_CASE_GROUPS) {
    counts[g] = homeCases.filter((c) => c.group === g).length;
  }
  return counts;
});

/** 当前筛选下渲染的卡。 */
const visibleCases = computed(() =>
  activeCaseFilter.value === 'all'
    ? homeCases
    : homeCases.filter((c) => c.group === activeCaseFilter.value),
);

/** 胶囊清单（文案双语；角标取分组卡数）。 */
const caseFilters = computed((): { key: HomeCaseFilter; label: string }[] =>
  isEn.value
    ? [
        { key: 'all', label: 'All scenarios' },
        { key: 'ai', label: 'AI-native' },
        { key: 'core', label: 'Forms & data' },
        { key: 'media', label: 'Media & interaction' },
      ]
    : [
        { key: 'all', label: '全部场景' },
        { key: 'ai', label: 'AI 原生场景' },
        { key: 'core', label: '核心表单与数据' },
        { key: 'media', label: '媒体与交互' },
      ],
);

/** 站点语言前缀：en locale 的文档在 /en/** 下。 */
const localePrefix = computed(() => (isEn.value ? '/en' : ''));

const startHref = computed(() =>
  activeEnd.value === 'web'
    ? `${localePrefix.value}/guide/web/intro`
    : `${localePrefix.value}/guide/uni/quick-start`,
);
const componentsHref = computed(() =>
  activeEnd.value === 'web'
    ? `${localePrefix.value}/components/web/button`
    : `${localePrefix.value}/components/uni/button`,
);

/** CTA —— VitePress SPA 导航（SnButton 无 href prop，路由在此统一接管）。 */
function navTo(url: string): void {
  router.go(url);
}

// ─── 风格切换胶囊（官方 Style Pack，整站生效） ────────────────────────────
//
// 与 StyleSwitcher 同一条管线：snCssVars 写 `#snui-docs-pack`，
// `snui-skin-*` 挂 body。若用户在主题编辑器里留下过试验样式
// （#snui-theme-editor-css），这里把它移除 —— 胶囊选择成为当前权威，
// 否则两份 CSS 的先后顺序取决于访问路径，表现不可预测。

const PACKS = allPacks.map((p) => ({
  name: p.name,
  label: p.label,
  color: p.theme?.semantic?.action?.primary ?? '#1677ff',
}));
const activePack = ref<string>('default');

function applyPack(name: string): void {
  activePack.value = name;
  const pack = getPack(name);
  if (!pack) return;

  document.getElementById('snui-theme-editor-css')?.remove();

  let styleEl = document.getElementById('snui-docs-pack') as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'snui-docs-pack';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = snCssVars({
    theme: pack.theme,
    style: pack.style,
    density: pack.density,
  });

  document.body.classList.forEach((c) => {
    if (c.startsWith('snui-skin-')) document.body.classList.remove(c);
  });
  if (name !== 'default') document.body.classList.add(`snui-skin-${name}`);
}

/** 中后台布局胶囊（admin-layout 四形态，标准壳）。 */
const layoutStyles = [
  {
    key: 'side',
    name: 'pro-layout-web-side',
    label: 'side',
    blurb: isEn.value ? 'Classic sidebar' : '经典侧栏',
  },
  {
    key: 'top',
    name: 'pro-layout-web-top',
    label: 'top',
    blurb: isEn.value ? 'Top nav' : '顶部菜单',
  },
  {
    key: 'mix',
    name: 'pro-layout-web-mix',
    label: 'mix',
    blurb: isEn.value ? 'Top + side' : '顶部 + 侧栏',
  },
  {
    key: 'dual',
    name: 'pro-layout-web-dual',
    label: 'dual',
    blurb: isEn.value ? 'Icon rail + submenu' : '图标栏 + 二级列',
  },
];

/** 图表画廊：各类型一张卡（与 /echarts 共用 registry）。 */
const chartIds = [
  'line-basic',
  'area-soft',
  'bar-group',
  'bar-stack',
  'pie-ring',
  'gauge-basic',
] as const;
const chartsHref = computed(() => `${localePrefix.value}/echarts/overview`);
const layoutHref = computed(() => `${localePrefix.value}/ecosystem/plugins/admin-layout`);
</script>

<template>
  <SnConfigProvider>
    <div class="sn-home" :class="{ 'sn-home--dark': isDark }">
      <div class="sn-home__inner">
        <!-- ─────────── Hero ─────────── -->
        <section class="sn-home__hero">
          <!-- 端切换胶囊置顶（dawnuix 式：库切换在标题上方） -->
          <div class="sn-home__tabs" :aria-label="t.tablistLabel">
            <SnSegment v-model="activeEnd" :options="endOptions" size="lg" />
          </div>

          <!-- 中文主标题 + 英文手写体：Aidian 只有拉丁字形（无中文），所以中西文
               必须是两个元素、各自绑定字体，不能让一个 family 兜底。 -->
          <h1 class="sn-home__title">
            <span class="sn-home__title-zh">把设计系统写进 AI 时代</span>
            <span class="sn-home__title-en">The Foundation for your AI-Native Design System</span>
          </h1>

          <p class="sn-home__lede">{{ t.subtitle }}</p>

          <div class="sn-home__actions">
            <SnButton variant="default" size="large" @click="navTo(startHref)">
              {{ t.ctaStart }}
              <SnIcon class="sn-home__cta-icon" :icon="ArrowRight" />
            </SnButton>
            <SnButton variant="tertiary" size="large" @click="navTo(componentsHref)">
              {{ t.ctaComponents }}
            </SnButton>
          </div>

          <!-- 风格切换胶囊：官方 Style Pack，点选整站换肤 -->
          <div class="sn-home__styles" role="group" :aria-label="t.styleLabel">
            <span class="sn-home__styles-label">{{ t.styleLabel }}</span>
            <button
              v-for="pack in PACKS"
              :key="pack.name"
              type="button"
              class="sn-home__style-chip"
              :class="{ 'sn-home__style-chip--active': activePack === pack.name }"
              :aria-pressed="activePack === pack.name"
              @click="applyPack(pack.name)"
            >
              <span class="sn-home__style-dot" :style="{ background: pack.color }" />
              {{ pack.label }}
            </button>
          </div>

          <!-- 数据条：1px 分隔的四列统计（数字为手维护的诚实计数） -->
          <ul class="sn-home__stats">
            <li v-for="s in t.stats" :key="s.label">
              <b>{{ s.value }}</b>
              <span>{{ s.label }}</span>
            </li>
          </ul>
        </section>

        <!-- ─────────── 场景案例：一面响应式瀑布流 ─────────── -->
        <section class="sn-home__section" aria-labelledby="sn-home-showcase-title">
          <header class="sn-home__section-head">
            <div class="sn-home__section-hd-txt">
              <p class="sn-home__kicker">{{ t.showcaseKicker }}</p>
              <h2 id="sn-home-showcase-title" class="sn-home__section-title">
                {{ t.showcaseTitle }}
              </h2>
              <p class="sn-home__section-hint">{{ t.showcaseHint }}</p>

              <!-- 筛选胶囊（仅 Web 端；uni 模板是另一套注册表，不做筛选） -->
              <div
                v-if="activeEnd === 'web'"
                class="sn-home__filters"
                role="tablist"
                :aria-label="t.showcaseTitle"
              >
                <button
                  v-for="f in caseFilters"
                  :key="f.key"
                  type="button"
                  role="tab"
                  class="sn-home__filter"
                  :class="{ 'sn-home__filter--active': activeCaseFilter === f.key }"
                  :aria-selected="activeCaseFilter === f.key"
                  @click="activeCaseFilter = f.key"
                >
                  <span>{{ f.label }}</span>
                  <span class="sn-home__filter-count">{{ caseGroupCounts[f.key] }}</span>
                </button>
              </div>
            </div>
            <a
              class="sn-home__text-link"
              :href="componentsHref"
              @click.prevent="navTo(componentsHref)"
            >
              {{ t.seeAllComponents }} →
            </a>
          </header>

          <!-- Web 端：中性预览案例卡 —— 3 列平衡瀑布流 -->
          <SnWaterfall
            v-if="activeEnd === 'web'"
            :min-column-width="340"
            :columns="3"
            :column-gap="22"
            :row-gap="22"
          >
            <SnHomeCaseCard
              v-for="c in visibleCases"
              :key="c.id"
              :size="c.size"
              :title="caseTextOf(c.id, homeLocale).title"
              :desc="caseTextOf(c.id, homeLocale).desc"
              :badge="c.badge"
              :index="caseIndexLabels[c.id]"
              :accent="c.accent"
              :api="c.api"
              :status="c.status"
              :featured="c.group === 'ai'"
            >
              <SnHomeCaseDemo :id="c.id as HomeCaseId" />
            </SnHomeCaseCard>
          </SnWaterfall>

          <!-- uni 端：uni-templates —— 真实模板的手机模拟器瀑布流 -->
          <SnWaterfall v-else :min-column-width="264" :columns="3" :column-gap="20" :row-gap="26">
            <SnHomeUniTemplate
              v-for="tpl in uniTemplates"
              :key="tpl.id"
              :id="tpl.id"
              :route="tpl.route"
              :height="tpl.h"
              :locale="homeLocale"
            />
          </SnWaterfall>
        </section>

        <!-- ─────────── 设计原则：1px 折叠线框 cards4 ─────────── -->
        <section class="sn-home__section" aria-labelledby="sn-home-why-title">
          <header class="sn-home__section-head">
            <div class="sn-home__section-hd-txt">
              <p class="sn-home__kicker">{{ t.whyKicker }}</p>
              <h2 id="sn-home-why-title" class="sn-home__section-title">{{ t.whyTitle }}</h2>
            </div>
          </header>
          <div class="sn-home__cards4">
            <article v-for="(p, i) in t.principles" :key="p.title" class="sn-home__pcard">
              <span class="sn-home__pcard-num">{{ String(i + 1).padStart(2, '0') }}</span>
              <h3>{{ p.title }}</h3>
              <p>{{ p.desc }}</p>
            </article>
          </div>
        </section>

        <!-- ─────────── 中后台布局（切换胶囊） ─────────── -->
        <section class="sn-home__section" aria-labelledby="sn-home-layout-title">
          <header class="sn-home__section-head">
            <div class="sn-home__section-hd-txt">
              <p class="sn-home__kicker">{{ t.layoutKicker }}</p>
              <h2 id="sn-home-layout-title" class="sn-home__section-title">{{ t.layoutTitle }}</h2>
              <p class="sn-home__section-hint">{{ t.layoutHint }}</p>
            </div>
            <a class="sn-home__text-link" :href="layoutHref" @click.prevent="navTo(layoutHref)">
              {{ t.layoutDocs }} →
            </a>
          </header>
          <div class="sn-home__panel">
            <LayoutShowcase :styles="layoutStyles" initial="side" />
          </div>
        </section>

        <!-- ─────────── 图表画廊（各类型卡片） ─────────── -->
        <section class="sn-home__section" aria-labelledby="sn-home-charts-title">
          <header class="sn-home__section-head">
            <div class="sn-home__section-hd-txt">
              <p class="sn-home__kicker">{{ t.chartsKicker }}</p>
              <h2 id="sn-home-charts-title" class="sn-home__section-title">{{ t.chartsTitle }}</h2>
              <p class="sn-home__section-hint">{{ t.chartsHint }}</p>
            </div>
            <a class="sn-home__text-link" :href="chartsHref" @click.prevent="navTo(chartsHref)">
              {{ t.chartsMore }} →
            </a>
          </header>
          <div class="sn-home__charts">
            <HomeChartCard v-for="id in chartIds" :key="id" :id="id" />
          </div>
        </section>
      </div>
    </div>
  </SnConfigProvider>
</template>

<style scoped>
/* ─────────── 画布与设计 token（dawnuix 式极简语言） ───────────
 * 平铺近白底 + 单强调色（沿用站点品牌色）+ 1px 线框 + 紧凑字距。
 * 不参与 Style Pack 换肤（文档站 token 无 landing 变体）；
 * 导航栏（custom.css §15）压在本画布上形成一体。 */
.sn-home {
  --snh-bg: #fafafa;
  --snh-bg2: #ffffff;
  --snh-fg: #0d0d0d;
  --snh-fg2: #555555;
  --snh-fg3: #8a8a8a;
  --snh-line: #e7e7e7;
  --snh-line2: #d9d9d9;
  --snh-chip: #f1f1f1;
  --snh-btn: #0d0d0d;
  --snh-btn-fg: #fafafa;
  --snh-accent: var(--vp-c-brand-1);
  --snh-max: 1200px;
  --snh-mono: var(--vp-font-family-mono, ui-monospace, 'SF Mono', Menlo, Consolas, monospace);
  --snh-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --snh-pop: cubic-bezier(0.34, 1.56, 0.64, 1);
  /* 首页中文统一使用自托管 MiSans 字体库（--vp-font-family-base），
   * 让 hero / 区块标题 / 卡片文案与全站中文保持同一套字形。 */
  font-family: var(--vp-font-family-base);
  width: 100%;
  background: var(--snh-bg);
  color: var(--snh-fg);
}
.sn-home--dark {
  --snh-bg: #0a0a0a;
  --snh-bg2: #121212;
  --snh-fg: #f2f2f2;
  --snh-fg2: #a6a6a6;
  --snh-fg3: #6e6e6e;
  --snh-line: #1f1f1f;
  --snh-line2: #2c2c2c;
  --snh-chip: #181818;
  --snh-btn: #f2f2f2;
  --snh-btn-fg: #0a0a0a;
}
/* 胶囊 / CTA 都是 <button>，UA 默认字体不继承 body —— 不显式指回字体库，
 * 这些中文会退回系统字库，和正文的 MiSans 字形不一致。英文手写体标题
 * 仍由 .sn-home__title-en 单独指定 Aidian Script（只有拉丁字形）。 */
.sn-home button {
  font-family: var(--vp-font-family-base);
}

/* 边轨内容容器：max 1200 + 两侧虚线轨（dawnuix 签名元素） */
.sn-home__inner {
  max-width: var(--snh-max);
  margin: 0 auto;
  padding: 0 40px 72px;
  border-left: 1px dashed var(--snh-line2);
  border-right: 1px dashed var(--snh-line2);
}

/* ─────────── Hero ─────────── */
.sn-home__hero {
  text-align: center;
  padding: 120px 0 8px;
}

/* ── 端切换胶囊：外壳/滑块/交互由 SnSegment 承载，这里只管排版间距 ── */
.sn-home__tabs {
  display: inline-flex;
  margin-bottom: 36px;
}

/* Title —— 两行两副面孔：中文主行深色，英文手写体次行灰。
 * font-weight: 400 on the h1 — the Aidian face has a single weight and would
 * otherwise be synthesised bold. */
.sn-home__title {
  font-weight: 400;
  margin: 0;
}
.sn-home__title-zh {
  display: block;
  font-family: var(--vp-font-family-base);
  font-size: clamp(40px, 6.5vw, 72px);
  font-weight: 700;
  line-height: 1.06;
  letter-spacing: -0.035em;
}
.sn-home__title-en {
  display: block;
  margin-top: 10px;
  font-family: 'Aidian Script', var(--vp-font-family-base);
  font-size: clamp(30px, 4.4vw, 48px);
  font-weight: 400;
  line-height: 1.22;
  letter-spacing: 0.005em;
  color: var(--snh-fg3);
}

/* Lede */
.sn-home__lede {
  max-width: 580px;
  margin: 24px auto 0;
  font-size: 17px;
  line-height: 1.7;
  color: var(--snh-fg2);
}

/* ── Actions ── */
.sn-home__actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
  flex-wrap: wrap;
}
/* 主 CTA 读作品牌填充；次 CTA 读作 dawnuix 式描边胶囊（深浅各一套） */
.sn-home__actions :deep(.sn-button--tertiary) {
  background: transparent;
  border-color: var(--snh-line2);
  color: var(--snh-fg);
}
.sn-home__actions
  :deep(.sn-button--tertiary:hover:not(.sn-button--disabled):not(.sn-button--loading)) {
  background: var(--snh-chip);
  border-color: var(--snh-fg3);
  color: var(--snh-fg);
}
.sn-home__cta-icon {
  width: var(--sn-web-icon-size-small);
  height: var(--sn-web-icon-size-small);
  margin-left: 2px;
}
.sn-home__cta-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

/* ── 风格切换胶囊（dawnuix chip：1px 内描边、平色、无玻璃感） ── */
.sn-home__styles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: fit-content;
  margin: 26px auto 0;
}
.sn-home__styles-label {
  padding: 0 6px 0 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--snh-fg3);
}
.sn-home__style-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  box-shadow: inset 0 0 0 1px var(--snh-line2);
  color: var(--snh-fg2);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s,
    box-shadow 0.15s;
}
.sn-home__style-chip:hover {
  background: var(--snh-chip);
  color: var(--snh-fg);
}
.sn-home__style-chip--active {
  box-shadow: inset 0 0 0 1px var(--snh-accent);
  color: var(--snh-accent);
  background: transparent;
}
.sn-home__style-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid var(--snh-line2);
}

/* ── stats 数据条：四列 1px 分隔（dawnuix hp-stats） ── */
.sn-home__stats {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 64px 0 0;
  padding: 0;
  border-top: 1px solid var(--snh-line);
  border-bottom: 1px solid var(--snh-line);
}
.sn-home__stats li {
  padding: 34px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.sn-home__stats li + li {
  border-left: 1px solid var(--snh-line);
}
.sn-home__stats b {
  font-size: 34px;
  font-weight: 650;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.sn-home__stats span {
  font-size: 13.5px;
  color: var(--snh-fg3);
}

/* ─────────── 通用区块（dawnuix hp-block：左对齐 kicker + 大标题 + 右侧文字链） ─────────── */
.sn-home__section {
  padding: 88px 0 8px;
}
.sn-home__section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 36px;
}
.sn-home__kicker {
  margin: 0 0 10px;
  font-size: 12px;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: var(--snh-fg3);
}
.sn-home__section-title {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 40px);
  line-height: 1.12;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.sn-home__section-hint {
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.65;
  color: var(--snh-fg2);
}
.sn-home__text-link {
  flex: none;
  font-size: 14px;
  text-decoration: none;
  color: var(--snh-fg);
  border-bottom: 1px solid var(--snh-line2);
  padding-bottom: 1px;
  white-space: nowrap;
  transition: border-color 0.2s;
}
.sn-home__text-link:hover {
  border-color: var(--snh-fg);
}

/* ─── 场景案例：筛选胶囊（dawnuix chip 语言，非玻璃拟态） ─── */
.sn-home__filters {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 20px;
}
.sn-home__filter {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border: none;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1px var(--snh-line2);
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--snh-fg2);
  cursor: pointer;
  transition:
    background-color 0.2s,
    color 0.2s,
    box-shadow 0.2s;
}
.sn-home__filter:hover {
  color: var(--snh-fg);
  background: var(--snh-chip);
}
/* 激活态 = fg/bg 反色（dawnuix 式）：底用 fg，文字必须用 bg，
 * 否则同色文字贴同色底会被整个吞掉。 */
.sn-home__filter--active {
  font-weight: 600;
  color: var(--snh-bg);
  background: var(--snh-fg);
  box-shadow: none;
}
.sn-home__filter--active .sn-home__filter-count {
  color: var(--snh-bg);
  background: transparent;
}
.sn-home__filter-count {
  padding: 1px 7px;
  border-radius: 999px;
  font-family: var(--snh-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--snh-fg3);
  background: var(--snh-chip);
}

/* ─── 设计原则 cards4：1px 折叠线框（dawnuix hp-cards4） ─── */
.sn-home__cards4 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: var(--snh-line);
  border: 1px solid var(--snh-line);
  border-radius: 18px;
  overflow: hidden;
}
.sn-home__pcard {
  background: var(--snh-bg2);
  padding: 28px 24px 30px;
}
.sn-home__pcard-num {
  display: block;
  margin-bottom: 26px;
  font-family: var(--snh-mono);
  font-size: 12px;
  color: var(--snh-fg3);
}
.sn-home__pcard h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 620;
  letter-spacing: -0.02em;
}
.sn-home__pcard p {
  margin: 10px 0 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: var(--snh-fg2);
}

/* 面板（布局 / 图表共用外壳）：1px 线框 + bg2 */
.sn-home__panel {
  padding: 16px;
  border: 1px solid var(--snh-line);
  border-radius: 18px;
  background: var(--snh-bg2);
}

/* 图表画廊 */
.sn-home__charts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

/* ─────────── Mobile adaptations ─────────── */
@media (max-width: 960px) {
  .sn-home__inner {
    padding: 0 20px 48px;
  }
  .sn-home__hero {
    padding: 88px 0 8px;
  }
  .sn-home__tabs {
    margin-bottom: 24px;
  }
  .sn-home__stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .sn-home__stats li:nth-child(3) {
    border-left: 0;
  }
  .sn-home__stats li:nth-child(n + 3) {
    border-top: 1px solid var(--snh-line);
  }
  .sn-home__cards4 {
    grid-template-columns: repeat(2, 1fr);
  }
  .sn-home__charts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sn-home__section {
    padding: 64px 0 8px;
  }
}

@media (max-width: 620px) {
  .sn-home__cards4 {
    grid-template-columns: minmax(0, 1fr);
  }
  .sn-home__charts {
    grid-template-columns: minmax(0, 1fr);
  }
  .sn-home__stats b {
    font-size: 26px;
  }
  .sn-home__section-head {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 640px) {
  .sn-home__actions {
    flex-direction: column;
    align-items: stretch;
    width: 100%;
    max-width: 280px;
    margin-left: auto;
    margin-right: auto;
    gap: 8px;
  }
  .sn-home__actions :deep(.sn-button) {
    width: 100%;
  }
}
</style>
