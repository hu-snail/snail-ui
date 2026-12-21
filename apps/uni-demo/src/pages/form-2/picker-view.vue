<script setup lang="ts">
// 由 scripts/gen-pages.mjs 生成，勿手改 —— picker-view 组件全部场景聚合页（静态展开）。
import Demo0 from './demos/picker-view-mp-basic.vue';
import Demo1 from './demos/picker-view-mp-wheel.vue';
import Demo2 from './demos/picker-view-mp-icons.vue';
import Demo3 from './demos/picker-view-mp-rich.vue';
import Demo4 from './demos/picker-view-mp-slots.vue';
import Demo5 from './demos/picker-view-mp-band-mode.vue';
import Demo6 from './demos/picker-view-mp-band-dots.vue';
import Demo7 from './demos/picker-view-mp-band-soft.vue';
import Demo8 from './demos/picker-view-mp-band.vue';
import Demo9 from './demos/picker-view-mp-cascade.vue';
import Demo10 from './demos/picker-view-mp-disabled.vue';
import Demo11 from './demos/picker-view-mp-immediate.vue';
import Demo12 from './demos/picker-view-mp-keys.vue';
import Demo13 from './demos/picker-view-mp-rows.vue';
import Demo14 from './demos/picker-view-mp-custom-style.vue';
import DemoModuleHead from '../../components/DemoModuleHead.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
import { useDemoUi } from '../../state/demo-ui';

// 场景标题双语（中/英切换见 DemoPageShell）。
const { t } = useDemoUi();
</script>

<template>
  <DemoPageShell
    class="demo-host"
    :title-zh="'选择器视图'"
    :title-en="'Picker View'"
    :desc="'内嵌滚轮选择'"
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
        <DemoModuleHead class="demo-host" :title="t('wheel 风格', 'Wheel style')" badge="wheel" />
        <view class="module__body">
          <Demo1 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('图标选项', 'Icon options')" badge="icons" />
        <view class="module__body">
          <Demo2 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('富内容行', 'Rich rows')" badge="rich" />
        <view class="module__body">
          <Demo3 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('时间槽', 'Time slots')" badge="slots" />
        <view class="module__body">
          <Demo4 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('分列与渐变带', 'Split & gradient bands')"
          badge="band-mode"
        />
        <view class="module__body">
          <Demo5 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('点阵纹理带', 'Dotted texture band')"
          badge="band-dots"
        />
        <view class="module__body">
          <Demo6 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('整幅软色带', 'Full soft band')"
          badge="band-soft"
        />
        <view class="module__body">
          <Demo7 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('胶囊带主题', 'Band theme')" badge="band" />
        <view class="module__body">
          <Demo8 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('级联模式（`cascade`）', 'Cascade mode (`cascade`)')"
          badge="cascade"
        />
        <view class="module__body">
          <Demo9 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('禁用（`disabled`）', 'Disabled (`disabled`)')"
          badge="disabled"
        />
        <view class="module__body">
          <Demo10 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="
            t('拖动即时回写（`immediateChange`）', 'Live commit while dragging (`immediateChange`)')
          "
          badge="immediate"
        />
        <view class="module__body">
          <Demo11 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="
            t(
              '自定义字段名（`valueKey` / `labelKey` / `childrenKey`）',
              'Custom field names (`valueKey` / `labelKey` / `childrenKey`)',
            )
          "
          badge="keys"
        />
        <view class="module__body">
          <Demo12 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="
            t(
              '滚筒几何（`itemHeight` / `visibleItemCount`）',
              'Roller geometry (`itemHeight` / `visibleItemCount`)',
            )
          "
          badge="rows"
        />
        <view class="module__body">
          <Demo13 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="
            t(
              '根节点样式（`customClass` / `customStyle`）',
              'Root styling (`customClass` / `customStyle`)',
            )
          "
          badge="custom-style"
        />
        <view class="module__body">
          <Demo14 class="demo-host" />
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
