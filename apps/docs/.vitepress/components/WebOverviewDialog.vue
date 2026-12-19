<script setup lang="ts">
/**
 * WebOverviewDialog — 总览页的组件试玩弹窗（dawnuix zoom 式布局）。
 *
 * 左舞台：当前场景的真实 demo SFC 渲染（右侧场景 chips 切换场景）；
 * 舞台内容与组件文档页「案例 Demos」一一对应 —— 每个场景渲染同一个
 * demo 文件，弹窗里看到的永远和文档页一致。
 * 右侧面板：组件双语元信息 + 场景 chips + 查看文档入口。
 * 键盘：← → 在组件列表中切换，Esc 关闭（与 dawnuix zoom 交互一致）。
 */
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { Component } from 'vue';
import { useData } from 'vitepress';
import { Check, Copy } from 'lucide-vue-next';
import { SnDialog, SnIcon } from '@snui/vue-web';
import DialogStage from './DialogStage.vue';
import type {
  WebOverviewGroup,
  WebOverviewItem,
} from '../utils/web-overview-data';
import { coverDemoName } from '../utils/web-overview-data';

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
        demoHint: 'Demo scene — pick a scenario below',
        hintBar: '← → switch · Esc close',
        docs: 'Open docs',
      }
    : {
        demoHint: '场景 demo —— 用场景切换预览',
        hintBar: '← → 切换 · Esc 关闭',
        docs: '查看文档',
      },
);

/* ── 场景 chips（切换舞台 demo 场景） ──
 * 注意：demo 组件**不能**经 defineAsyncComponent / <Suspense> 引入 ——
 * vitepress 页面包 Suspense，异步子组件会让本组件永远悬挂在 pending
 * （isMounted 不触发、DOM 不提交）。这里手动 import() 后赋 shallowRef。 */
const activeDemo = ref<string>('');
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
                <!-- 舞台永远渲染当前场景的真实 demo SFC —— 与组件文档页
                     「案例 Demos」同源同文件，「基础用法」不再是占位单实例。
                     （手动 import 后的 shallowRef，不经 Suspense） -->
                <component
                  :is="demoComp"
                  v-if="demoComp"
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
            {{ t.demoHint }}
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
  /* 舞台 = 纯色底，与文档页 demo 卡片（Demo.vue .sn-demo__card）完全同源：
   * 同 var(--vp-c-bg) 底 + 同款 1px 描边 —— 弹窗预览与文档页 demo 视觉一致。 */
  --snwd-stage: var(--vp-c-bg);
  --snwd-stage-ring: rgba(9, 9, 11, 0.08);
  --snwd-stage-fg: #333333;
  --snwd-stage-no: #9a9a9a;
  --snwd-stage-chip: #ffffff;
  --snwd-stage-chip-fg: #555555;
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
  --snwd-stage: var(--vp-c-bg);
  --snwd-stage-ring: rgba(250, 250, 250, 0.09);
  --snwd-stage-fg: #eeeeee;
  --snwd-stage-no: #6f6f6f;
  --snwd-stage-chip: #1c1c1c;
  --snwd-stage-chip-fg: #cfcfcf;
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
  /* 纯色底 + 1px 描边：与文档页 demo 卡片同款，弹窗预览与文档页视觉同源 */
  background: var(--snwd-stage);
  box-shadow: inset 0 0 0 1px var(--snwd-stage-ring);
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
.sn-webov-dialog__demo {
  width: 100%;
  display: grid;
  place-items: center;
}
.sn-webov-dialog__loading {
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  color: var(--snwd-fg3);
}
/* 场景 chips（右侧面板内，暗色语言） */
.sn-webov-dialog__scenes {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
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
/* hover 反色：背景转深（chip-fg），文字用面板底色 —— 浅色模式即白字；
 * 深色模式 hover 背景为浅灰，深字同样可读（与 active 态同一文字语言）。 */
.sn-webov-dialog__scene:hover {
  background: var(--snwd-stage-chip-fg);
  color: var(--snwd-bg);
}
.sn-webov-dialog__scene--active {
  background: var(--snwd-stage-fg);
  /* 激活文字用面板底色（--snwd-bg），落在任一主题的舞台底色上都可读 */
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
