# uni-demo-x mp 页面级 demo-host 规则压过 demo 根 scoped flex —— 容器 gap 全线失效

日期：2026-11-30 · 关联 commit：fix(uni-demo) demo-host · 关联任务：标签 demo 布局修复（用户设备截图报障）

## 现场现象

微信小程序（uni-app x 产物）组件 demo 页（标签页最先报障）：

- `.sn-demo__row` 行内标签之间的水平间距正常；
- `.sn-demo--stack` 两个 row 之间（以及 demo 与说明文字之间）的纵向间距**完全消失**；
- 同类纵向堆叠 demo（avatar / pagination / collapse / backtop …）大面积同样塌陷。

## 根因（特异性竞争，不是 WXSS 不支持 gap）

修复 0c8cfc9d 时，gen-pages 给每个生成页面塞了一条**页面 scoped** 规则：

```css
/* #ifdef MP-WEIXIN */
.demo-host { display: block; width: 100%; }
/* #endif */
```

页面 scoped 编译产物是 `.demo-host[class].data-v-页id` —— 特异性 **(0,3,0)**。

uni-app x（vapor）把外部传入的 `class="demo-host"` 连同页面作用域类一起
**合并进 demo 组件根节点**（H5 是真实宿主节点、类不合并——所以 H5 无此问题，
这正是当年注释"只敢在 MP-WEIXIN 里加 display"的原因，但 MP 的类合并形态
才是更危险的）。

于是这条页面规则同样命中 demo 根节点，并压过它自己的 scoped 规则
`.sn-demo--stack.data-v-demo { display: flex; ... gap }`（特异性 **(0,2,0)**）：

- `display: flex → block`：flex 容器的 `gap` 不再生效（block 布局无 gap）；
- 行内 `.sn-demo__row` 是组件内部普通节点，不带 `demo-host` 类，不受影响
  → 水平间距还在，纵向塌 0，与截图完全吻合。

## 修复

1. 规则上移 `App.vue` / `App.uvue` 全局（特异性 **(0,1,0)**）：压得住宿主节点
   的 inline 默认收缩，压不过任何 scoped 声明。放在 `.sn-demo` 原语**之前**
   ——两者同特异性，后声明者胜，类合并形态下 demo 根要赢的是 flex。
2. `gen-pages.mjs` 模板删除页面级规则；swipe-action-mp-cell-group demo
   （0c8cfc9d 第三层）里的 demo 局部版本一并移除。
3. 守卫：`check-x.mjs` 6b —— App.uvue 必须带全局规则、pages/ 生成树禁止
   `.demo-host { display }`，回归直接 FAIL。

## 反模式（要避开的写法）

- **页面 scoped 规则去改"外部传入类的组件根"**：特异性 0,3,0 > 组件根
  scoped 0,2,0，uni-app x 类合并形态下必然覆盖组件布局。demo 宿主类、
  custom-class 类的兜底样式一律放 App 全局。
- 同特异性下 App 全局规则的**声明顺序**本身就是语义（前面的让位、后面的赢），
  排序注释要写清楚为什么。

## 适用范围

本项目（uni-app x / mp-weixin demo 脚手架）。跨端组件库（packages/uni）不涉及
——组件根样式永远在自己 scoped 块内，外部只通过 custom-style / token 覆盖。

## 对应代码

- apps/uni-demo/src/App.vue（全局 .demo-host 块，`#ifdef MP-WEIXIN`）
- apps/uni-demo/scripts/gen-pages.mjs（模板尾部注释）
- apps/uni-demo-x/scripts/check-x.mjs（6b 守卫）
- apps/uni-demo/src/pages/feedback-2/demos/swipe-action-mp-cell-group.vue
