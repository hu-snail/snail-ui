<script setup lang="ts">
/** Demo: sn-wheel-picker — 内容自定义：`#option` 插槽渲染图标行，选中行图标描虚线框 + 文字转主题色。
 *
 * mp-weixin 端作用域插槽的二级转发不可用（uni-app x mp alpha 缺陷），条件
 * 编译切换为 sn-picker-view 一级使用——两个组件共用同一滚轮渲染与插槽
 * 契约，真机已验证一级插槽正常。图标走内置目录（`icon` 字符串，bell /
 * wallet / user 均在 sn-icon 内置目录中）；iconfont `name` 路径需要宿主
 * 加载字体，demo 应用不提供。颜色显式声明 token（AUI-UNI-FB-023）。 */
import { ref } from 'vue';
import SnWheelPicker from '@snui/uni-src/components/sn-wheel-picker/sn-wheel-picker.vue';
import SnPickerView from '@snui/uni-src/components/sn-picker-view/sn-picker-view.vue';
import SnIcon from '@snui/uni-src/components/sn-icon/sn-icon.vue';

const choices = [
  { value: 'notification', label: 'Notification' },
  { value: 'payment', label: 'Payment' },
  { value: 'personal', label: 'Personal' },
];
const iconNames: Record<string, string> = {
  notification: 'bell',
  payment: 'wallet',
  personal: 'user',
};
const value = ref<Array<string | number>>(['notification']);

const iconNameOf = (option: { value: unknown }): string =>
  iconNames[String(option.value)] ?? 'bell';
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <!-- #ifndef MP-WEIXIN -->
    <SnWheelPicker
      v-model="value"
      :columns="[choices]"
      :visible-item-count="3"
      :item-height="52"
      custom-style="--sn-picker-view-wheel-inset: 150rpx"
    >
      <template #option="{ option, active }">
        <view class="icon-row">
          <view class="icon-box" :class="{ 'icon-box--active': active }">
            <SnIcon
              :icon="iconNameOf(option)"
              :size="28"
              :color="active ? 'var(--sn-mp-color-action-primary)' : 'var(--sn-mp-color-text-tertiary)'"
            />
          </view>
          <text class="icon-row__label" :class="{ 'icon-row__label--active': active }">
            {{ option.label }}
          </text>
        </view>
      </template>
    </SnWheelPicker>
    <!-- #endif -->
    <!-- #ifdef MP-WEIXIN -->
    <SnPickerView
      v-model="value"
      :columns="[choices]"
      wheel
      vibrate-short
      :visible-item-count="3"
      :item-height="52"
      custom-style="--sn-picker-view-wheel-inset: 150rpx"
    >
      <template #option="{ option, active }">
        <view class="icon-row">
          <view class="icon-box" :class="{ 'icon-box--active': active }">
            <SnIcon
              :icon="iconNameOf(option)"
              :size="28"
              :color="active ? 'var(--sn-mp-color-action-primary)' : 'var(--sn-mp-color-text-tertiary)'"
            />
          </view>
          <text class="icon-row__label" :class="{ 'icon-row__label--active': active }">
            {{ option.label }}
          </text>
        </view>
      </template>
    </SnPickerView>
    <!-- #endif -->
    <text class="sn-demo__meta">已选：{{ value[0] }}（#option 插槽自定义行内容）</text>
  </view>
</template>

<style scoped>
.icon-row {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  flex-direction: row;
}

.icon-row__label {
  margin-left: 16rpx;
  font-size: 30rpx;
  color: var(--sn-mp-color-text-secondary);
}

.icon-row__label--active {
  color: var(--sn-mp-color-action-primary);
  font-weight: var(--sn-mp-font-weight-semibold);
}


.icon-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border: 2rpx dashed transparent;
  border-radius: 14rpx;
  color: var(--sn-mp-color-text-tertiary);
}

.icon-box--active {
  border-color: var(--sn-mp-color-action-primary);
  color: var(--sn-mp-color-action-primary);
}

.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}
</style>
