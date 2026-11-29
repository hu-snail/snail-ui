# AUI-UNI-FB-023 — uni-x MP 图标颜色时好时坏：SelectorQuery 桥整体静默失效，probe 落死墨色

- 状态：RESOLVED（web/单元已验证；MP 真机待 HBuilderX 重编译后确认）
- 范围：`packages/uni/src/components/sn-icon/{sn-icon-mp.ts,sn-icon.vue,sn-icon-color-vars.ts}`、
  `packages/uni/src/components/sn-config-provider/sn-config-provider.vue`
- 类型：MP 运行时缺陷（§103 立档）

## 现场

用户多轮反馈 uni-demo-x 微信小程序端图标颜色不对（"都是黑色"/"又不对了"），
**时好时坏**：同一页面有时全部正确（白色/蓝色齿轮），有时唯独 `settings` 系列实例
（变体行、自定义背景、纯图标行）全部深色，而相邻 check / search / plus 等图标正常。

## 取证（微信开发者工具自动化，automation_evaluate 运行时探测）

在**问题状态正在发生**的模拟器里实测：

1. `wx.createSelectorQuery().select('.sn-icon').fields({computedStyle:['color']})`
   —— **回调 3s 内不触发**（连返回空结果都没有）；
2. `boundingClientRect` / `selectViewport().scrollOffset` —— **同样不回调**；
   页面级 / 组件 `$scope` 级 / viewport 级全灭；
3. `wx.getSystemInfo` —— 回调正常（普通异步 API 通道健康）；
4. console 无任何报错；`q.select(...)` 链式 API 存在、`exec()` 同步返回正常；
5. 同一编译产物里 sn-swipe-action 等组件同样依赖 SelectorQuery（其测量功能
   在重页面同样存在时好时坏的隐患）。

结论：**uni-app x MP（HBuilderX 1.129.1-alpha 编译器 + DevTools 36.6）的
SelectorQuery 节点回调在该重 demo 页上整体静默失效** —— 渲染层忙时丢弃查询
请求、无错误无日志。而 sn-icon 的取色 probe（AUI-UNI-FB-021 的 $scope 优先 +
有界重试）以 SelectorQuery 为唯一 MP 取色来源，查询死了 → 6 轮重试全部落空 →
落到 `ICON_INK_FALLBACK`（#1a1a1a 近黑）。哪个实例在通道失效前没赶上，哪个
就永远是黑色；通道恢复后重进页面又能全对 —— 完美解释"时好时坏"。

## 修法（查询失效不再是死黑）

三级失败阶梯（`useMpIconColor`，sn-icon-mp.ts）：

1. 具体 color prop → 原样烘焙（不变）；
2. SelectorQuery probe → 真实级联色（不变，通道健康时最精确）；
3. **新增** `resolveIconColorVar`（sn-icon-color-vars.ts）：probe 预算耗尽后，
   把非具体 color prop（`var(--sn-mp-color-*)` / `var(--aui-color-*)`）解析成
   token 字面值 —— light/dark 两套表，值与 tokens-mp 别名层 / 静态样式表 /
   `.sn-theme-dark` 一一对应（MP 组件无法从 JS 读 CSS 变量，镜像表是唯一
   通道；注释里已写明同步契约）；
4. `ICON_INK_FALLBACK` 仅在连字面值都推不出来时使用（`currentColor` 无字面
   语义，保持墨色）。

主题来源：`sn-config-provider` 新增 `provide('snui-theme', computed(() =>
props.theme))`（MP 组件读不到根节点 class/data 属性，必须走 provide）；
sn-icon `inject('snui-theme')` 选择表，未包 provider 视为 light。

## 测试

- `sn-icon-color-vars.test.ts`：字面值解析 / dark 表 / var fallback 链 /
  currentColor 与未知名返回 null / 覆盖 sn-button 三条变体通道的 token；
- `sn-icon-mp.test.ts` 追加**失败阶梯行为测试**：死查询桥（回调永不触发）
  下 `var(--sn-mp-color-text-on-primary)` 在重试预算耗尽后解析为 `#ffffff`、
  `currentColor` 保持墨色 —— 直接复现并锁定 FB-023 现场；
- sn-icon 全套 140/140 PASS；typecheck / lint 0 error 0 warning。

## 产物纪律（FB-022 已立档的三步管线）

`pnpm -F @snui/uni-x build` → `sync-uni-x` → `check`（1509/1509 fresh）。
MP 端验证需 HBuilderX 重新「运行到微信开发者工具」（无 CLI 可编程触发）。

## Follow-up

- sn-swipe-action 等其余 SelectorQuery 消费者在该环境同样暴露（测量时好时
  坏）—— 待观察真机是否复现，必要时套用同一阶梯策略（独立任务）。
- SelectorQuery 全灭疑似 uni-x 编译器/DevTools 组合问题，可向 DCloud 反馈
  （最小复现：重 demo 页 + 自动化 evaluate 里 selectViewport 不回调）。
