<script setup lang="ts">
/** Demo: sn-wheel-picker — 弹层组装：sn-popup + 自定义标题行 + wheel 滚轮 + 块级确认按钮（提醒时间场景）。 */
import { ref } from 'vue';
import SnPopup from '@snui/uni-src/components/sn-popup/sn-popup.vue';
import SnWheelPicker from '@snui/uni-src/components/sn-wheel-picker/sn-wheel-picker.vue';

const times = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30'];
const draft = ref<Array<string | number>>(['09:00']);
const saved = ref<Array<string | number>>(['09:00']);
const open = ref(false);

const saveReminder = (): void => {
  saved.value = draft.value.slice();
  open.value = false;
};
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <view class="sn-demo__button" @tap="open = true"><text>设置提醒时间</text></view>
    <text class="sn-demo__meta">已保存：{{ saved[0] }}（弹层内 wheel 滚轮 + 滑动轻震）</text>
    <SnPopup v-model="open" position="bottom" round>
      <view class="sheet">
        <view class="sheet__head">
          <text class="sheet__title">设置提醒时间</text>
          <view class="sheet__close" role="button" aria-label="关闭" @tap="open = false">
            <text class="sheet__close-x">✕</text>
          </view>
        </view>
        <SnWheelPicker v-model="draft" :columns="[times]" :visible-item-count="5" />
        <view class="sheet__save" role="button" aria-label="保存提醒" @tap="saveReminder">
          <text class="sheet__save-text">保存提醒</text>
        </view>
      </view>
    </SnPopup>
  </view>
</template>

<style scoped>
.sn-demo__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 72rpx;
  padding: 0 32rpx;
  border-radius: var(--sn-mp-button-radius);
  background-color: var(--sn-mp-color-action-primary);
  color: var(--sn-mp-color-text-on-primary);
  font-size: 28rpx;
  flex-direction: row;
}

.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}

.sheet {
  padding: 32rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
}

.sheet__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-direction: row;
}

.sheet__title {
  font-size: 32rpx;
  font-weight: var(--sn-mp-font-weight-semibold);
  color: var(--sn-mp-color-text-primary);
}

.sheet__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: var(--sn-mp-radius-xl);
  background-color: var(--sn-mp-color-background-subtle);
}

.sheet__close-x {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-secondary);
}

.sheet__save {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 96rpx;
  margin-top: 24rpx;
  border-radius: var(--sn-mp-radius-full);
  background-color: var(--sn-mp-color-action-primary);
}

.sheet__save-text {
  font-size: 30rpx;
  font-weight: var(--sn-mp-font-weight-semibold);
  color: var(--sn-mp-color-text-on-primary);
}
</style>
