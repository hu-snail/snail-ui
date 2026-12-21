<script setup lang="ts">
// 由 scripts/gen-pages.mjs 生成，勿手改 —— cell 组件全部场景聚合页（静态展开）。
import Demo0 from './demos/cell-mp-basic.vue';
import Demo1 from './demos/cell-mp-card.vue';
import Demo2 from './demos/cell-mp-icon.vue';
import Demo3 from './demos/cell-mp-layout.vue';
import Demo4 from './demos/cell-mp-link.vue';
import Demo5 from './demos/cell-mp-no-border.vue';
import DemoModuleHead from '../../components/DemoModuleHead.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
import { useDemoUi } from '../../state/demo-ui';

// 场景标题双语（中/英切换见 DemoPageShell）。
const { t } = useDemoUi();
</script>

<template>
  <DemoPageShell
    class="demo-host"
    :title-zh="'单元格'"
    :title-en="'Cell'"
    :desc="'列表行容器，可组合图标与箭头'"
    :bg="''"
  >
    <view class="page">
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('基础用法', 'Basic usage')"
          badge="basic"
          inset
        />
        <view class="module__body">
          <Demo0 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('卡片', 'Card')" badge="card" inset />
        <view class="module__body">
          <Demo1 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('图标', 'Icon')" badge="icon" inset />
        <view class="module__body">
          <Demo2 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('布局', 'Layout')" badge="layout" inset />
        <view class="module__body">
          <Demo3 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('link', 'Link')" badge="link" inset />
        <view class="module__body">
          <Demo4 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('无边框', 'No border')"
          badge="no-border"
          inset
        />
        <view class="module__body">
          <Demo5 class="demo-host" />
        </view>
      </view>
    </view>
  </DemoPageShell>
</template>

<style scoped>
.page {
  padding: 0 0 48rpx;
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

/* cell：场景模块透明变体——单元格分组自带 surface 背景，即组件的真实形态；白卡底会与
 * 组件背景双重叠加。去掉卡底与描边，分组直接浮在页面画布上，层级由
 * 分组自身的圆角 / 描边 / 分隔线承担。 */
.module {
  background: transparent;
  border: none;
  box-shadow: none;
}

.module {
  padding-left: 0;
  padding-right: 0;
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
