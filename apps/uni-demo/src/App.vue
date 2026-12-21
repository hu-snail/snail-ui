<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app';
// Token 样式链（按 tokens-mp 头部约定：base → alias → 组件样式）。
// @snui/uni/styles 只消费 --sn-mp-*，本身不定义——缺 base/alias 两层时
// H5 端组件调色全链失效（气泡等面板背景 transparent）。
import '@snui/tokens/styles/index.css';
import '@snui/tokens-mp/styles/index.css';
import '@snui/uni/styles';
import { initDemoBridge } from './state/demo-bridge';
import { useDemoUi } from './state/demo-ui';

const { followSystemTheme } = useDemoUi();

// #ifdef H5
// 宿主（docs iframe）桥：URL 初始态 + postMessage 同步主题/语言。
initDemoBridge();
// #endif
// 系统主题跟随：无显式选择时按 prefers-color-scheme / uni.onThemeChange 走。
followSystemTheme();

onLaunch(() => {});
onShow(() => {});
onHide(() => {});
</script>

<style>
/* 全局主题变量与动画（demo-shell / demo-glass 体系，见 DemoPageShell）。 */
page {
  --demo-page-bg: #f8fafc;
  /* 画布渐变（组件规范视觉稿）：slate-50 → slate-200，分区卡片浮在其上。 */
  --demo-page-canvas: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 55%, #e7eaf0 100%);
  /* 卡片：白底 + slate 描边 + 柔影（首页双列卡与组件页场景卡共用）。 */
  --demo-card-bg: rgba(255, 255, 255, 0.92);
  --demo-card-border: rgba(226, 232, 240, 0.8);
  --demo-card-shadow: 0 8rpx 32rpx -8rpx rgba(15, 23, 42, 0.06);
  --demo-btn-bg: rgba(255, 255, 255, 0.66);
  --demo-btn-border: rgba(255, 255, 255, 0.85);
  --demo-search-bg: rgba(255, 255, 255, 0.88);
  --demo-chip-bg: rgba(241, 245, 249, 0.9);
  --demo-chip-border: rgba(226, 232, 240, 0.8);
  --demo-icon-bg: linear-gradient(135deg, #eaf1ff, #dbe7ff);
  --demo-icon-fg: #4c7cf0;
  --demo-title: #1c2030;
  --demo-text: #565d73;
  --demo-text-3: #8f97ad;
  background-color: #f8fafc;
}

/* 组件 token 锚定（关键修复）：tokens-mp 的 --sn-mp-* 颜色别名在某些环境
 *（系统深色 + uni h5 的 page 样式注入）会在 body 层被深色字面污染，导致
 * 浅色模式下组件面板发黑。在 shell 根节点把全部 --sn-mp-color-* 重新锚定到
 * --aui 链——元素自身的声明优先于继承值，污染被就近覆盖；深色时 .dark 翻转
 * --aui，锚定链自动跟随（与 @snui/uni/styles 内置 .dark 块的值一致）。 */
.demo-shell {
  --sn-mp-color-text-primary: var(--aui-color-text-primary);
  --sn-mp-color-text-secondary: var(--aui-color-text-secondary);
  --sn-mp-color-text-disabled: var(--aui-color-text-disabled);
  --sn-mp-color-text-tertiary: var(--aui-color-text-tertiary);
  --sn-mp-color-text-on-primary: var(--aui-color-text-on-primary);
  --sn-mp-color-background-surface: var(--aui-color-background-surface);
  --sn-mp-color-background-subtle: var(--aui-color-background-subtle);
  --sn-mp-color-background-elevated: var(--aui-color-background-elevated);
  --sn-mp-color-background-overlay: var(--aui-color-background-overlay);
  --sn-mp-color-background-soft: var(--aui-color-background-subtle);
  --sn-mp-color-background-sunken: var(--aui-color-background-sunken);
  --sn-mp-color-background-inverse: var(--aui-color-background-inverse);
  --sn-mp-color-border-default: var(--aui-color-border-default);
  --sn-mp-color-border-subtle: var(--aui-color-border-subtle);
  --sn-mp-color-action-primary: var(--aui-color-action-primary);
  --sn-mp-color-action-primary-hover: var(--aui-color-action-primary-hover);
  --sn-mp-color-action-primary-soft: var(--aui-color-action-primary-soft);
  --sn-mp-color-feedback-success: var(--aui-color-feedback-success);
  --sn-mp-color-feedback-success-soft: var(--aui-color-feedback-success-soft);
  --sn-mp-color-feedback-warning: var(--aui-color-feedback-warning);
  --sn-mp-color-feedback-warning-soft: var(--aui-color-feedback-warning-soft);
  --sn-mp-color-feedback-danger: var(--aui-color-feedback-danger);
  --sn-mp-color-feedback-danger-hover: var(--aui-color-feedback-danger-hover);
  --sn-mp-color-feedback-danger-soft: var(--aui-color-feedback-danger-soft);
  --sn-mp-color-feedback-info: var(--aui-color-feedback-info);
  --sn-mp-color-input-bg: var(--aui-color-background-surface);
  --sn-mp-color-input-text: var(--aui-color-text-primary);
  --sn-mp-color-input-placeholder: var(--aui-color-text-disabled);
  --sn-mp-color-input-border: var(--aui-color-border-default);
  --sn-mp-color-input-border-focus: var(--aui-color-action-primary);
  --sn-mp-color-control-unchecked: var(--aui-color-border-default);
  --sn-mp-color-control-knob: var(--aui-color-background-elevated);
  --sn-mp-color-volcano: var(--aui-color-volcano);
  --sn-mp-color-volcano-soft: var(--aui-color-volcano-soft);
  --sn-mp-color-lightblue: var(--aui-color-lightblue);
  --sn-mp-color-lightblue-soft: var(--aui-color-lightblue-soft);
  --sn-mp-color-cyan: var(--aui-color-cyan);
  --sn-mp-color-cyan-soft: var(--aui-color-cyan-soft);
  --sn-mp-color-pink: var(--aui-color-pink);
  --sn-mp-color-pink-soft: var(--aui-color-pink-soft);
  --sn-mp-color-purple: var(--aui-color-purple);
  --sn-mp-color-purple-soft: var(--aui-color-purple-soft);
}

/* 深色主题：demo 骨架变量替换（挂在使用方根节点 demo-shell--dark 上）；
 * 组件库 token 由 `@snui/uni/styles` 内置的 `.dark` 块翻转（49 变量，含
 * soft tints / sunken），根节点同时挂 `dark` 类即可作用到所有 demo 组件。
 * 这里只补组件库深色块没有的一处：开关/复选的旋钮在两种主题下都保持浅色
 * （tokens-mp 对该插槽的设计约定——rail 是品牌色实底）。 */
.demo-shell--dark {
  --sn-mp-color-control-knob: #e4e4e7;
  --demo-page-bg: #121020;
  --demo-page-canvas: linear-gradient(180deg, #171526 0%, #121020 100%);
  --demo-card-bg: linear-gradient(150deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03));
  --demo-card-border: rgba(255, 255, 255, 0.1);
  --demo-card-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.4);
  --demo-btn-bg: rgba(255, 255, 255, 0.1);
  --demo-btn-border: rgba(255, 255, 255, 0.16);
  --demo-search-bg: rgba(255, 255, 255, 0.07);
  --demo-chip-bg: rgba(255, 255, 255, 0.08);
  --demo-chip-border: rgba(255, 255, 255, 0.12);
  --demo-icon-bg: rgba(124, 92, 252, 0.22);
  --demo-icon-fg: #a9bcff;
  --demo-title: #eef1fa;
  --demo-text: #a7aec4;
  --demo-text-3: #6d7488;
}

/* #ifdef MP-WEIXIN */
/* mp 自定义组件外壳节点按内容收缩（inline 语义）：宿主转 block 铺满列宽，
 * 否则 demo 列宽 = 各宿主 max-content —— 右锚定元素（swipe 操作钮等）不贴
 * 屏幕右缘、模块徽标行停在内容宽度处（0c8cfc9d 设备实测回归）。
 *
 * 必须放在 App 全局（特异性 0,1,0）而不是页面 scoped：uni-app x 会把外部
 * class 连同页面作用域类一起合并进 demo 组件根节点，页面 scoped 规则
 * （.demo-host[class].data-v-page，0,3,0）会压过 demo 根自己的 scoped
 * flex（.sn-demo--stack.data-v-demo，0,2,0）——根节点 display:flex 被改成
 * block，容器 flex gap 全线失效，所有纵向堆叠 demo（tag / avatar /
 * pagination …）的行距塌成 0（设备实测回归）。全局 0,1,0 压得住宿主节点
 * 的 inline 默认值，又压不过任何 scoped 声明，类合并与真实宿主两个世界
 * 都成立。本块必须位于下方 .sn-demo 原语之前：两者同特异性，后声明者胜，
 * 类合并形态下 demo 根要赢的是 flex。H5 端不能加 display——会盖掉 demo
 * 根的 flex，保持 ifdef 圈定。 */
.demo-host {
  display: block;
  width: 100%;
}
/* #endif */

/* demo 场景布局原语：`sn-demo` / `--stack` / `--column` 被全部 demo 根节点
 * 使用，但此前**没有任何定义**——根节点退化成普通块流，内联 `<text>` 说明文字
 * 与 `display: inline-flex` 的按钮会被排到同一行，出现「按钮压住说明文字」。
 * 这里补上最小定义：竖向 flex 栈（flex item 自动块级化，行内按钮不再回溯到
 * 文字行），按钮按内容宽度左对齐。 */
.sn-demo {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  box-sizing: border-box;
}

/* uni-app x 的 view 默认 overflow: hidden（H5 / MP 默认 visible），demo 脚手架
 * 的每一层（场景卡 module / 页面 page / shell）都会把伸出卡片边界的弹层
 * （tooltip / popover 等绝对定位气泡）裁掉半截——只修弹层组件自身不够，链条
 * 上任何一层 hidden 都会裁。脚手架全链放开；弹层组件根节点已各自声明
 * visible（如 sn-tooltip）。逐类单规则：uni-app x 对逗号选择器列表的解析
 * 不保证可用。 */
.module {
  overflow: visible;
}
.module__body {
  overflow: visible;
}
.page {
  overflow: visible;
}
.demo-shell__body {
  overflow: visible;
}
.demo-shell {
  overflow: visible;
}
.sn-demo {
  overflow: visible;
}
.sn-demo--stack {
  overflow: visible;
}
.sn-demo--column {
  overflow: visible;
}
.sn-demo__row {
  overflow: visible;
}

/* uni-app x web 运行时对每个 view 施加 `uni-app uni-view { overflow: hidden }`
 * 默认值——demo 源码里**各自声明的包装类**（如 `.sn-popover-demo__center`）
 * 无法穷举，弹层组件的气泡会被任意一层裁掉。用元素选择器全量放开。
 * !important 必须带：uni-app x web 把运行时基础样式表注入在 App 样式之后，
 * 同特异的 App 规则按顺序反而会输（实测）。
 *
 * 仅 uni-app x web 编译：`WEB` 在标准 uni-app H5 里同样为真（platform h5
 * 会置 WEB），必须再叠一层 UNI_APP_X 才能把标准 H5 / MP 排除在外——它们的
 * view 默认就是 visible，这条 !important 对它们没有放开作用，只会反向覆盖
 * 组件自身的普通 `overflow: hidden`（如 sn-swipe-action 的 root）：根节点
 * 一旦不裁剪，闭合态驻外（translateX ±100%）的动作区就把页面 scrollWidth
 * 撑宽，滑动手势顺手把整页横移（设备实测：390px 视口 → 552px）。App（native）
 * 端元素选择器由 uni-x 管线按支持度处理（unsupported 即 dropped+reported），
 * 脚手架与弹层包装的裁剪由上方逐类规则覆盖。 */
/* #ifdef UNI_APP_X */
/* #ifdef WEB */
uni-app uni-view {
  overflow: visible !important;
}
view {
  overflow: visible !important;
}
/* #endif */
/* #endif */

/* popover demo 的局部包装类：uni-app x 按「类在哪个样式表定义」附加作用域
 * 属性——只在 demo 自己 scoped 样式里声明的类不带 App 作用域，上面的全局
 * uni-view 规则与脚手架规则都碰不到它们，气泡照样被裁。把类登记到 App
 * 样式后，使用该类的元素会带上 App 的 data-v，规则即可命中（zh / en 两个
 * demo 变体共用类名，一处登记双端生效）。 */
.sn-popover-demo__center {
  overflow: visible;
}
.sn-popover-demo__cell {
  overflow: visible;
}
.sn-popover-demo__grid {
  overflow: visible;
}
.sn-popover-demo__row {
  overflow: visible;
}
.sn-popover-demo__space {
  overflow: visible;
}
.sn-popover-theme__pane {
  overflow: visible;
}
.sn-popover-theme__label {
  overflow: visible;
}
.sn-popover-theme__meta {
  overflow: visible;
}
.sn-popover-theme__space {
  overflow: visible;
}

.sn-demo--stack {
  gap: 20rpx;
}

.sn-demo--column {
  gap: 16rpx;
}

.sn-demo__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16rpx;
}

.sn-demo__button {
  align-self: flex-start;
}

/* 玻璃卡：透明渐变 + 圆角 + 描边。
 * 注意：这里刻意**不用** backdrop-filter——它会为 position: fixed 的后代
 * 创建 containing block，把弹窗类 demo（calendar / popup / dialog …）钉在
 * 卡片坐标系里，配合 overflow 裁切显示不全。玻璃感由透明渐变 + 描边 + 柔影
 * 承担；需要真实毛玻璃的容器（搜索框）单独加 blur。 */
.demo-glass {
  background: var(--demo-card-bg);
  border: 1px solid var(--demo-card-border);
  border-radius: var(--sn-mp-radius-xl);
  box-shadow: var(--demo-card-shadow);
}

@keyframes demo-fade-in {
  from {
    opacity: 0;
    transform: translateY(16rpx);
  }
  to {
    opacity: 1;
    /* none 而非 translateY(0)：动画结束后的 fill 保留值若带 transform，
     * 会把 .home 变成 fixed 弹窗的 containing block。 */
    transform: none;
  }
}
</style>
