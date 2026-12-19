<script setup lang="ts">
/**
 * WebOverviewDialog — 总览页的组件试玩弹窗（dawnuix zoom 式布局）。
 *
 * 左舞台：当前组件的真实渲染。两种模式：
 *   - **live 模式**（基础组件）：直接实例化组件本体，右侧面板的 props
 *     修改实时绑定到舞台上 —— props 面板是真正的调节器。
 *   - **demo 模式**（复合组件）：渲染选中的 demo SFC（场景 chips 切换）；
 *     props 面板仍展示契约行但不可调（demo 内部状态无法从外部覆写）。
 * 右侧面板：props 行按 type 字符串解析成控件（boolean→SnSwitch、
 * 'a'|'b' union→SnSegment、number→SnInputNumber、其余→SnInput）。
 * 键盘：← → 在组件列表中切换，Esc 关闭（与 dawnuix zoom 交互一致）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { Component } from 'vue';
import { useData } from 'vitepress';
import { Check, Copy } from 'lucide-vue-next';
import * as VueWeb from '@snui/vue-web';
import {
  SnDialog,
  SnIcon,
  SnInput,
  SnInputNumber,
  SnSegment,
  SnSwitch,
} from '@snui/vue-web';
import DialogStage from './DialogStage.vue';
import type {
  WebOverviewGroup,
  WebOverviewItem,
} from '../utils/web-overview-data';
import { coverDemoName, WEB_OVERVIEW_LIVE } from '../utils/web-overview-data';

const props = defineProps<{
  /** 当前展示的组件（null = 弹窗关闭）。 */
  item: (WebOverviewItem & { group: WebOverviewGroup }) | null;
  /** 同组组件清单（← → 切换的列表）。 */
  list: (WebOverviewItem & { group: WebOverviewGroup })[];
  isDark: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'step', delta: 1 | -1): void;
}>();

const { lang } = useData();
const isEn = computed(() => lang.value === 'en-US');
const t = computed(() =>
  isEn.value
    ? {
        liveHint: 'Live component — tune props on the right',
        demoHint: 'Demo scene — pick a scenario below',
        sceneLabel: 'Scenes',
        hintBar: '← → switch · Esc close',
        docs: 'Open docs',
        none: '—',
      }
    : {
        liveHint: '活体组件 —— 直接试用',
        demoHint: '场景 demo —— 用场景切换预览',
        sceneLabel: '场景',
        hintBar: '← → 切换 · Esc 关闭',
        docs: '查看文档',
        none: '—',
      },
);

/** doc-pages slug → vue-web 导出名（Button → SnButton）。 */
const compOf = (item: WebOverviewItem): Component | undefined => {
  const exportName = `Sn${item.en.replace(/[^A-Za-z]/g, '')}`;
  const candidate = (VueWeb as unknown as Record<string, unknown>)[exportName];
  return typeof candidate === 'object' || typeof candidate === 'function'
    ? (candidate as Component)
    : undefined;
};

/* ── live 舞台状态 ── */
const liveComp = computed(() =>
  props.item && WEB_OVERVIEW_LIVE.has(props.item.slug) ? compOf(props.item) : undefined,
);
/** live = 组件本体可解析；否则退化为 demo 模式。 */
const isLive = computed(() => liveComp.value !== undefined);

/** live 舞台里组件的默认 slot 文案（无 slot 的组件忽略它，无副作用）。 */
const liveDefaultText = computed(() => {
  if (!props.item) return '';
  return isEn.value ? `${props.item.en} example` : `${props.item.zh}示例`;
});

/* ── 场景 chips（demo 模式 / live 模式都提供，切换 demo 场景） ──
 * 注意：demo 组件**不能**经 defineAsyncComponent / <Suspense> 引入 ——
 * vitepress 页面包 Suspense，异步子组件会让本组件永远悬挂在 pending
 * （isMounted 不触发、DOM 不提交）。这里手动 import() 后赋 shallowRef。 */
const activeDemo = ref<string>('');
/** 当前选中场景是否为「基础用法」（第一个）—— live 单实例组件只在它上面展示，
 * 其它场景一律渲染对应 demo（chip 切换必须有可见反馈）。 */
const onFirstScene = computed(() => {
  const first = props.item?.demos[0]?.name;
  return !first || activeDemo.value === first;
});
const demoComp = shallowRef<Component | null>(null);

async function loadScene(item: WebOverviewItem, name: string): Promise<void> {
  // resolveModule 语义复刻：zh demo 优先，en 阴影可选（demo-loader 内部
  // 的 defineAsyncComponent 会进 Suspense，所以这里不走它，只借 key 规则）。
  demoComp.value = null;
  try {
    const mod = await import(`../demo/${name}.vue`);
    demoComp.value = (mod as { default: Component }).default;
  } catch {
    try {
      const mod = await import(`../demo-en/${name}.vue`);
      demoComp.value = (mod as { default: Component }).default;
    } catch {
      demoComp.value = null;
    }
  }
}

watch(
  () => props.item?.slug,
  () => {
    activeDemo.value = props.item?.demos[0]?.name ?? '';
    const name =
      props.item?.demos.find((d) => d.name === activeDemo.value)?.name ??
      (props.item ? coverDemoName(props.item.slug, isEn.value) : undefined);
    if (name && props.item) void loadScene(props.item, name);
    else demoComp.value = null;
  },
  { immediate: true },
);
watch([activeDemo, () => props.item?.slug], () => {
  if (props.item && activeDemo.value) void loadScene(props.item, activeDemo.value);
});

/* ── 舞台预览：原比例（1:1）显示，不做缩放；超高/超宽 demo 由 canvas
 * 滚动条查看 —— 组件以真实尺寸呈现，视觉比例与实际一致。 */

const localePrefix = computed(() => (isEn.value ? '/en' : ''));
const docsHref = computed(() =>
  props.item ? `${localePrefix.value}/components/web/${props.item.slug}` : '#',
);

/* ── 复制源码：组件的 import 语句 ── */
const copiedSrc = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | null = null;
async function copyImport(): Promise<void> {
  if (!props.item) return;
  const exportName = `Sn${props.item.en.replace(/[^A-Za-z]/g, '')}`;
  const code = `import { ${exportName} } from '@snui/vue-web';`;
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    // clipboard API 不可用（非安全上下文）时退回 execCommand
    const ta = document.createElement('textarea');
    ta.value = code;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  copiedSrc.value = true;
  if (copiedTimer) clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => (copiedSrc.value = false), 1600);
}

const nameOf = computed(() =>
  props.item ? (isEn.value ? props.item.en : props.item.zh) : '',
);

/* ── 键盘导航（← → 切换 / Esc 关闭） ── */
function onKeydown(event: KeyboardEvent): void {
  if (!props.item) return;
  if (event.key === 'Escape') emit('close');
  else if (event.key === 'ArrowLeft') emit('step', -1);
  else if (event.key === 'ArrowRight') emit('step', 1);
}
onMounted(() => document.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));

</script>

<template>
  <!-- 弹窗外壳 = DialogStage（docs 站遮罩壳：Teleport to body / Esc / mask
       click，组件库 SnDialog 的 modal chrome）+ SnDialog 卡片本体。
       SnDialog 是 @snui/vue-web 的真组件 —— 由父级 v-if 条件挂载本组件。 -->
  <DialogStage :show="true" @close="emit('close')">
    <SnDialog
      class="sn-webov-dialog"
      :title="nameOf"
      :bordered="false"
      @close="emit('close')"
    >
      <div class="sn-webov-dialog__body" :class="{ 'sn-webov-dialog__body--dark': isDark }">
        <!-- ── 左舞台 ── -->
        <div class="sn-webov-dialog__stage">
          <span class="sn-webov-dialog__num">
            {{ item.group.items.findIndex((i) => i.slug === item.slug) + 1 }} ·
            {{ item.group.items.length }}
          </span>
          <div class="sn-webov-dialog__canvas">
                <!-- 场景优先：选中「基础用法」（第一个场景）以外的场景时渲染该
                     场景 demo；live 单实例组件只在默认场景展示（点场景 chip
                     必须能看到对应场景，否则切换无反馈） -->
                <component
                  :is="liveComp"
                  v-if="isLive && onFirstScene"
                  class="sn-webov-dialog__live"
                >
                  {{ liveDefaultText }}
                </component>
                <!-- demo：场景 SFC（手动 import 后的 shallowRef，不经 Suspense） -->
                <component
                  :is="demoComp"
                  v-else-if="demoComp"
                  class="sn-webov-dialog__demo"
                />
                <span v-else class="sn-webov-dialog__loading">—</span>
          </div>
        </div>

        <!-- ── 右侧面板 ── -->
        <div class="sn-webov-dialog__side">
          <div class="sn-webov-dialog__side-top">
            <span class="sn-webov-dialog__tag">{{ item.group.labelZh }}</span>
            <!-- 复制源码：组件的 import 语句（对齐文档页 quickActions 的复制引用） -->
            <button
              type="button"
              class="sn-webov-dialog__copy-src"
              :aria-label="copiedSrc ? (isEn ? 'Copied' : '已复制') : (isEn ? 'Copy import' : '复制源码')"
              @click="copyImport"
            >
              <SnIcon :icon="copiedSrc ? Check : Copy" :size="14" />
              {{ copiedSrc ? (isEn ? 'Copied' : '已复制') : (isEn ? 'Copy import' : '复制源码') }}
            </button>
          </div>
          <h2 class="sn-webov-dialog__title">{{ nameOf }}</h2>
          <p class="sn-webov-dialog__alt">{{ item.en }}</p>
          <p class="sn-webov-dialog__desc">
            {{ isEn ? item.descEn : item.descZh }}
          </p>
          <p class="sn-webov-dialog__mode-hint">
            {{ isLive ? t.liveHint : t.demoHint }}
          </p>

          <!-- 场景 chips：与舞台 demo 模块同一套语言（scene chip 样式） -->
          <div v-if="item.demos.length > 1" class="sn-webov-dialog__scenes sn-webov-dialog__scenes--side">
            <button
              v-for="d in item.demos.slice(0, 8)"
              :key="d.name"
              type="button"
              class="sn-webov-dialog__scene"
              :class="{ 'sn-webov-dialog__scene--active': activeDemo === d.name }"
              :title="d.blurb"
              @click="activeDemo = d.name"
            >
              {{ d.title }}
            </button>
          </div>


          <div class="sn-webov-dialog__foot">
            <span class="sn-webov-dialog__hint">{{ t.hintBar }}</span>
            <a class="sn-webov-dialog__docs" :href="docsHref">{{ t.docs }} →</a>
          </div>
        </div>
      </div>
    </SnDialog>
  </DialogStage>
</template>

<style scoped>
/* SnDialog 卡片内的双列内容；遮罩 / 居中 / Esc / mask-click 由 DialogStage 承担。
   面板/舞台配色全部走主题变量（浅深各一套），不硬编码黑。 */
.sn-webov-dialog {
  width: min(980px, 92vw);
}
.sn-webov-dialog__body {
  --snwd-bg: #ffffff;
  --snwd-fg: #0d0d0d;
  --snwd-fg2: #555555;
  --snwd-fg3: #8a8a8a;
  --snwd-line: #e7e7e7;
  --snwd-line2: #d9d9d9;
  --snwd-chip: #f1f1f1;
  --snwd-stage: radial-gradient(120% 90% at 50% 35%, #f7f7f7, #ececec 70%);
  --snwd-stage-fg: #333333;
  --snwd-stage-no: #9a9a9a;
  --snwd-stage-chip: #ffffff;
  --snwd-stage-chip-fg: #555555;
  --snwd-stage-line: #dcdcdc;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  color: var(--snwd-fg);
}
.sn-webov-dialog__body--dark {
  --snwd-bg: #121212;
  --snwd-fg: #f2f2f2;
  --snwd-fg2: #a6a6a6;
  --snwd-fg3: #6e6e6e;
  --snwd-line: #1f1f1f;
  --snwd-line2: #2c2c2c;
  --snwd-chip: #181818;
  --snwd-stage: radial-gradient(120% 90% at 50% 35%, #1a1a1a, #0b0b0b 70%);
  --snwd-stage-fg: #eeeeee;
  --snwd-stage-no: #6f6f6f;
  --snwd-stage-chip: #1c1c1c;
  --snwd-stage-chip-fg: #cfcfcf;
  --snwd-stage-line: #1c1c1c;
}

/* ── 左舞台 ──
 * 固定高度：预览区不随 demo 内容拉伸；超高 demo 在 canvas 内滚动查看。
 * 舞台背景圆角独立于卡片。 */
.sn-webov-dialog__stage {
  position: relative;
  display: flex;
  flex-direction: column;
  height: clamp(420px, 60vh, 640px);
  margin: 8px 0 12px 12px;
  border-radius: 18px;
  overflow: hidden;
  background: var(--snwd-stage);
  color: var(--snwd-stage-fg);
}
.sn-webov-dialog__num {
  position: absolute;
  left: 18px;
  top: 16px;
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  font-size: 12px;
  color: var(--snwd-stage-no);
}
.sn-webov-dialog__canvas {
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  padding: 44px 28px 20px;
  overflow: auto;
}
.sn-webov-dialog__live {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.sn-webov-dialog__demo {
  width: 100%;
  display: grid;
  place-items: center;
}
.sn-webov-dialog__loading {
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  color: var(--snwd-fg3);
}
/* 场景 chips（舞台底部，暗色语言） */
.sn-webov-dialog__scenes {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
/* 舞台底部的条（带顶分隔线）；右侧面板内的 chips 无分隔线 */
.sn-webov-dialog__scenes--stage {
  padding: 12px 18px 16px;
  border-top: 1px solid var(--snwd-stage-line);
}
.sn-webov-dialog__scenes-label {
  font-size: 11px;
  letter-spacing: 1.2px;
  color: var(--snwd-stage-no);
}
.sn-webov-dialog__scenes--side {
  margin-top: 14px;
}
.sn-webov-dialog__scene {
  padding: 5px 11px;
  border: 0;
  border-radius: 999px;
  background: var(--snwd-stage-chip);
  color: var(--snwd-stage-chip-fg);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.sn-webov-dialog__scene:hover {
  background: var(--snwd-stage-chip-fg);
  color: var(--snwd-stage-fg);
}
.sn-webov-dialog__scene--active {
  background: var(--snwd-stage-fg);
  /* color: var(--snwd-stage) 是渐变函数，不能当 color 用 —— 用面板底色 */
  color: var(--snwd-bg);
}

/* ── 右侧面板 ──
 * padding-bottom 0：底缘与舞台 margin-bottom(12px) 对齐，呼吸感由 foot 的
 * padding-top 提供 —— 两栏底缘严格平齐。padding-left 32：与舞台拉开间距。 */
.sn-webov-dialog__side {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 16px 20px 0 32px;
  overflow-y: auto;
}
/* 底栏贴齐右栏底部（与舞台 margin-bottom 同值），两栏底缘对齐 */
.sn-webov-dialog__side-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sn-webov-dialog__tag {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--snwd-fg2);
  box-shadow: inset 0 0 0 1px var(--snwd-line2);
}
/* 复制源码按钮（chip 语言：icon + 文案，复制后短暂切已复制态） */
.sn-webov-dialog__copy-src {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 11px;
  border: 0;
  border-radius: 999px;
  background: var(--snwd-chip);
  color: var(--snwd-fg2);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.sn-webov-dialog__copy-src:hover {
  color: var(--snwd-fg);
}
.sn-webov-dialog__copy-src:active {
  transform: scale(0.96);
}
.sn-webov-dialog__title {
  margin: 20px 0 0;
  font-size: 28px;
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
.sn-webov-dialog__alt {
  margin-top: 4px;
  font-size: 14px;
  color: var(--snwd-fg3);
}
.sn-webov-dialog__desc {
  margin: 12px 0 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--snwd-fg2);
}
.sn-webov-dialog__mode-hint {
  margin: 10px 0 0;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--snwd-chip);
  font-size: 12px;
  color: var(--snwd-fg3);
}


/* 底栏 */
.sn-webov-dialog__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 14px;
}
.sn-webov-dialog__hint {
  font-size: 12px;
  color: #8a8a8a;
}
.sn-webov-dialog__docs {
  font-size: 13px;
  color: inherit;
  text-decoration: none;
  border-bottom: 1px solid currentColor;
  padding-bottom: 1px;
}

/* ── 响应式：窄屏单列 ── */
@media (max-width: 760px) {
  .sn-webov-dialog__body {
    grid-template-columns: minmax(0, 1fr);
  }
  .sn-webov-dialog__stage {
    min-height: 300px;
  }
}
</style>
