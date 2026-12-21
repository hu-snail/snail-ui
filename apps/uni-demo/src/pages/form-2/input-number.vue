<script setup lang="ts">
// 由 scripts/gen-pages.mjs 生成，勿手改 —— input-number 组件全部场景聚合页（静态展开）。
import Demo0 from './demos/input-number-mp-basic.vue';
import Demo1 from './demos/input-number-mp-allow-null.vue';
import Demo2 from './demos/input-number-mp-step-strictly.vue';
import Demo3 from './demos/input-number-mp-size.vue';
import Demo4 from './demos/input-number-mp-long-press.vue';
import Demo5 from './demos/input-number-mp-controls.vue';
import Demo6 from './demos/input-number-mp-disabled.vue';
import Demo7 from './demos/input-number-mp-theme.vue';
import Demo8 from './demos/input-number-mp-round.vue';
import Demo9 from './demos/input-number-mp-custom-class.vue';
import Demo10 from './demos/input-number-mp-animation.vue';
import Demo11 from './demos/input-number-mp-before-change.vue';
import Demo12 from './demos/input-number-mp-commit-timing.vue';
import Demo13 from './demos/input-number-mp-commit-hooks.vue';
import Demo14 from './demos/input-number-mp-theme-state.vue';
import DemoModuleHead from '../../components/DemoModuleHead.vue';
import DemoPageShell from '../../components/DemoPageShell.vue';
import { useDemoUi } from '../../state/demo-ui';

// 场景标题双语（中/英切换见 DemoPageShell）。
const { t } = useDemoUi();
</script>

<template>
  <DemoPageShell
    class="demo-host"
    :title-zh="'计数器'"
    :title-en="'Input Number'"
    :desc="'步进数值输入'"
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
          :title="t('可空输入（allowNull）', 'Nullable input (allowNull)')"
          badge="allow-null"
        />
        <view class="module__body">
          <Demo1 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('步进吸附（stepStrictly）', 'Step snapping (stepStrictly)')"
          badge="step-strictly"
        />
        <view class="module__body">
          <Demo2 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead class="demo-host" :title="t('尺寸（size）', 'Size (size)')" badge="size" />
        <view class="module__body">
          <Demo3 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('长按连加（longPress）', 'Long-press repeat (longPress)')"
          badge="long-press"
        />
        <view class="module__body">
          <Demo4 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('按钮与输入开关', 'Buttons & input switches')"
          badge="controls"
        />
        <view class="module__body">
          <Demo5 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('禁用（disabled）', 'Disabled')"
          badge="disabled"
        />
        <view class="module__body">
          <Demo6 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('主题（theme）', 'Theme (theme)')"
          badge="theme"
        />
        <view class="module__body">
          <Demo7 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('圆角（round）', 'Rounded (round)')"
          badge="round"
        />
        <view class="module__body">
          <Demo8 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('自定义类名', 'Custom class')"
          badge="custom-class"
        />
        <view class="module__body">
          <Demo9 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('数字滚动动画（animation）', 'Rolling number animation (animation)')"
          badge="animation"
        />
        <view class="module__body">
          <Demo10 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('提交拦截（beforeChange）', 'Commit veto (beforeChange)')"
          badge="before-change"
        />
        <view class="module__body">
          <Demo11 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('提交时机与输入属性', 'Commit timing & input attrs')"
          badge="commit-timing"
        />
        <view class="module__body">
          <Demo12 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('取值规则综合', 'Value rules (combined)')"
          badge="commit-hooks"
        />
        <view class="module__body">
          <Demo13 class="demo-host" />
        </view>
      </view>
      <view class="module">
        <DemoModuleHead
          class="demo-host"
          :title="t('主题与状态综合', 'Theme & state (combined)')"
          badge="theme-state"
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
