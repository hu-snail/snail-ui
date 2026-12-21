<script setup lang="ts">
// 由 scripts/gen-pages.mjs 生成，勿手改 —— collapse 组件全部场景聚合页（静态展开）。
import Demo0 from './demos/collapse-mp-accordion.vue';
import Demo1 from './demos/collapse-mp-basic.vue';
import Demo2 from './demos/collapse-mp-before-expend.vue';
import Demo3 from './demos/collapse-mp-card.vue';
import Demo4 from './demos/collapse-mp-disabled.vue';
import Demo5 from './demos/collapse-mp-icon.vue';
import Demo6 from './demos/collapse-mp-more-slot.vue';
import Demo7 from './demos/collapse-mp-title-slot.vue';
import Demo8 from './demos/collapse-mp-viewmore.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
</script>

<template>
  <DemoPageShell
    class="demo-host"
    :title-zh="'折叠面板'"
    :title-en="'Collapse'"
    :desc="'可展开收起的内容分组'"
    :bg="''"
  >
    <view class="page">
      <Demo0 class="demo-host" />
      <Demo1 class="demo-host" />
      <Demo2 class="demo-host" />
      <Demo3 class="demo-host" />
      <Demo4 class="demo-host" />
      <Demo5 class="demo-host" />
      <Demo6 class="demo-host" />
      <Demo7 class="demo-host" />
      <Demo8 class="demo-host" />
    </view>
  </DemoPageShell>
</template>

<style scoped>
.page {
  padding: 24rpx 24rpx 48rpx;
}

/* 场景模块：白底圆角卡片（组件规范视觉稿：浅灰渐变画布上的浮起分区卡）。
 * 刻意不设 overflow / transform / backdrop-filter——它们会把 position: fixed
 * 的后代变成卡片坐标系，弹窗类 demo（calendar / popup / dialog …）会被困在
 * 卡片内裁切显示不全；层级感由描边 + 柔影承担。 */
.module {
  margin-bottom: 24rpx;
  padding: 32rpx;
  border-radius: var(--sn-mp-radius-xl);
  background: var(--demo-card-bg);
  border: 1px solid var(--demo-card-border);
  box-shadow: var(--demo-card-shadow);
}

.module__body {
  padding: 0;
}

/* mp 宿主铺宽规则已上移 App.vue 全局（#ifdef MP-WEIXIN .demo-host）：
 * 页面 scoped 规则会编译成 .demo-host[class].data-v-page（特异性 0,3,0），
 * 而 uni-app x 把外部类连同页面作用域类合并进 demo 组件根节点后，这条规则
 * 会压过 demo 根自己的 scoped flex（0,2,0）——display:flex 被改成 block，
 * 容器 flex gap 全线失效，所有纵向堆叠 demo 的行距塌成 0（设备实测回归）。
 * 全局低特异性（0,1,0）既压得住宿主节点的 inline 默认值，又压不过任何
 * scoped 声明，两个世界（类合并 / 真实宿主节点）都成立。 */
</style>
