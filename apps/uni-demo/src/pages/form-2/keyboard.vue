<script setup lang="ts">
// 由 scripts/gen-pages.mjs 生成，勿手改 —— keyboard 组件全部场景聚合页（静态展开）。
import Demo0 from './demos/keyboard-mp-basic.vue';
import Demo1 from './demos/keyboard-mp-decimal.vue';
import Demo2 from './demos/keyboard-mp-idcard.vue';
import Demo3 from './demos/keyboard-mp-car-custom.vue';
import Demo4 from './demos/keyboard-mp-labels.vue';
import Demo5 from './demos/keyboard-mp-scrim.vue';
import Demo6 from './demos/keyboard-mp-close-loading.vue';
import Demo7 from './demos/keyboard-mp-delete-key.vue';
import Demo8 from './demos/keyboard-mp-random-order.vue';
import DemoModuleHead from '../../components/DemoModuleHead.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
import { useDemoUi } from '../../state/demo-ui';

// 场景标题双语（中/英切换见 DemoPageShell）。
const { t } = useDemoUi();
</script>

<template>
  <DemoPageShell
    class="demo-host"
    :title-zh="'虚拟键盘'"
    :title-en="'Keyboard'"
    :desc="'自定义数字键盘'"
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
        <DemoModuleHead class="demo-host" :title="t('小数点', 'Decimal')" badge="decimal" />
        <view class="module__body">
          <Demo1 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('身份证', 'ID number')" badge="idcard" />
        <view class="module__body">
          <Demo2 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('car-custom', 'Car Custom')"
          badge="car-custom"
        />
        <view class="module__body">
          <Demo3 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('键位文案（deleteText / closeText）', 'Key labels (deleteText / closeText)')"
          badge="labels"
        />
        <view class="module__body">
          <Demo4 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('遮罩与弹层行为', 'Scrim & sheet behaviour')"
          badge="scrim"
        />
        <view class="module__body">
          <Demo5 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="
            t('关闭键加载态（closeButtonLoading）', 'Close-button loading (closeButtonLoading)')
          "
          badge="close-loading"
        />
        <view class="module__body">
          <Demo6 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('删除键开关（showDeleteKey）', 'Delete key toggle (showDeleteKey)')"
          badge="delete-key"
        />
        <view class="module__body">
          <Demo7 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('随机键序（randomKeyOrder）', 'Shuffled keys (randomKeyOrder)')"
          badge="random-order"
        />
        <view class="module__body">
          <Demo8 class="demo-host" />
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
