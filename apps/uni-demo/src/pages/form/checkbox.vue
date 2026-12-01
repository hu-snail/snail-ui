<script setup lang="ts">
// 由 scripts/gen-pages.mjs 生成，勿手改 —— checkbox 组件全部场景聚合页（静态展开）。
import Demo0 from './demos/checkbox-mp-basic.vue';
import Demo1 from './demos/checkbox-mp-card.vue';
import Demo2 from './demos/checkbox-mp-cell.vue';
import Demo3 from './demos/checkbox-mp-colors.vue';
import Demo4 from './demos/checkbox-mp-custom-style.vue';
import Demo5 from './demos/checkbox-mp-group-limits.vue';
import Demo6 from './demos/checkbox-mp-group-state.vue';
import Demo7 from './demos/checkbox-mp-icon.vue';
import Demo8 from './demos/checkbox-mp-indicator.vue';
import Demo9 from './demos/checkbox-mp-placement.vue';
import Demo10 from './demos/checkbox-mp-standalone.vue';
import Demo11 from './demos/checkbox-mp-toggle-all.vue';
import Demo12 from './demos/checkbox-mp-type.vue';
import DemoModuleHead from '../../components/DemoModuleHead.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
import { useDemoUi } from '../../state/demo-ui';

// 场景标题双语（中/英切换见 DemoPageShell）。
const { t } = useDemoUi();
</script>

<template>
  <DemoPageShell
    class="demo-host"
    :title-zh="'复选框'"
    :title-en="'Checkbox'"
    :desc="'多选控件'"
    :bg="''"
  >
    <view class="page">
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('基础用法', 'Basic usage')" badge="basic" />
        <view class="module__body">
          <Demo0 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('卡片模式（variant=card）', 'Card variant')"
          badge="card"
        />
        <view class="module__body">
          <Demo1 class="demo-host" />
        </view>
      </view>
      <view class="module module--bare">
        <DemoModuleHead
          class="demo-host"
          :title="t('结合 Cell 使用', 'Use inside Cell')"
          badge="cell"
        />
        <view class="module__body">
          <Demo2 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('选中颜色（checkedColor）', 'Checked colors (checkedColor)')"
          badge="colors"
        />
        <view class="module__body">
          <Demo3 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('自定义样式', 'Custom style')"
          badge="custom-style"
        />
        <view class="module__body">
          <Demo4 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('数量限制（min / max）', 'Count limits (min / max)')"
          badge="group-limits"
        />
        <view class="module__body">
          <Demo5 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('组状态与半选', 'Group state & half-check')"
          badge="group-state"
        />
        <view class="module__body">
          <Demo6 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('自定义图标（#icon 插槽）', 'Custom icon (#icon slot)')"
          badge="icon"
        />
        <view class="module__body">
          <Demo7 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('指示器位置与选中态', 'Indicator placement & checked paint')"
          badge="indicator"
        />
        <view class="module__body">
          <Demo8 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('布局与标签（placement / maxWidth）', 'Layout & label (placement / maxWidth)')"
          badge="placement"
        />
        <view class="module__body">
          <Demo9 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('独立用法与自定义取值', 'Standalone usage & custom values')"
          badge="standalone"
        />
        <view class="module__body">
          <Demo10 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('全选 / 全不选（toggleAll）', 'Select all / clear all (toggleAll)')"
          badge="toggle-all"
        />
        <view class="module__body">
          <Demo11 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('类型', 'Type')" badge="type" />
        <view class="module__body">
          <Demo12 class="demo-host" />
        </view>
      </view>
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

/* checkbox：checkbox-mp-cell 场景模块透明变体——场景自带
 * surface 背景（SnCellGroup 分组），即组件的真实形态；白卡底会与组件背景
 * 双重叠加。仅这些场景去底与描边，其余场景保留浮起分区卡。 */
.module--bare {
  background: transparent;
  border: none;
  box-shadow: none;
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
