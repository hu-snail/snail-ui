# input-number：滚动动画布局跳动 + demo 案例未居中（2026-11-29）

Type: gotcha · rule

**坑**（微信小程序 uni-demo-x 计数器页）:
1. 点击 +/- 触发 `animation` 时，计数器整体宽度收缩、加减按钮内跳，
   ~320ms 动画结束后又弹回原位。
2. demo 模块里的说明文字与计数器排成一行、多个计数器横向挤在一起；
   `theme` / `theme-state` 卡片内容重叠，案例整体贴左。

**根因**:
1. **动画宽度塌陷**：滚动动画期间字段用 `v-show="roll === null"` 隐藏，
   编译为 `display: none`。字段是 `__inner` 里唯一的在流子节点，隐藏后
   `__inner` 只剩 padding，inline-flex 根节点随即收窄（56+72+56rpx →
   padding 宽度）；roll 层是 absolute 覆盖层，不占位。动画结束字段恢复，
   宽度再弹回。
2. **demo 不居中**：两个叠加原因，任一单独存在都会让根布局失效。
   - App.vue 的全局 `.sn-demo` 规则受 MP 自定义组件样式隔离阻断，
     到不了 demo 组件内部（app.wxss 默认不作用于自定义组件）。
   - uni-app x vapor 把页面传入的 `class="demo-host"` 合并到**组件根 view**；
     页面级 `.demo-host[class].data-v-page`（0,3,0）压过 demo 根 scoped 规则
     （0,2,0），把根的 `display: flex` 拍平成块流（同
     `sn-toast-outside-close-mp-demo-spacing.md` 的根因 2）。

**教训**:
- 布局占位不要用 `v-show` / `display:none` 做「暂时隐藏」；需要保留尺寸时
  用 `opacity: 0`（或 visibility），让元素继续参与布局。
- **demo 根不要承载 flex/gap 布局语义**：栈布局、居中、网格一律下沉到
  内层 view（本次为 `.sn-demo__stack` / `.sn-demo__control` /
  `.sn-demo__grid`）。计数器根节点自带 `align-self: flex-start`，
  横向居中用行向 `justify-content: center`，不要用列向 `align-items`。
- 新增 demo 布局时先对照 `feedback-2/demos/toast-mp-basic.vue` 的内层
  stack 写法（设备实测过的模式）。

**验证**:
- 单测：`sn-input-number.test.ts` 78 过（新增「roll 期间字段保持在流内」回归）
- H5（uni-demo 生产包，390px 视口）：动画期间控件宽度 before = during =
  after = 112.3px，字段 `opacity: 0` 且 roll 层存在；主题网格 x/宽与卡片内容区
  一致（30.1 / 329.8）
- 标准 MP 编译（`build:mp-weixin`）与 HBuilderX mp-weixin 产物均含
  `.sn-demo__stack` / `.sn-demo__control` / `.sn-demo__grid` scoped 规则
- 微信模拟器截图：**NOT RUN**（automator 未就绪，未打扰正在运行的
  HBuilderX 会话）
