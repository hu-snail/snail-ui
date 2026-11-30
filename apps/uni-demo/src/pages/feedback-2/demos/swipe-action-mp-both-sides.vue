<script setup lang="ts">
/**
 * Demo: sn-swipe-action (uni-end) — left + right action areas (#left / #right slots).
 * Per AUI-DOCS-016: imports the real @snui/uni sn-swipe-action from its SFC source.
 */
import { ref } from 'vue';

import SnSwipeAction from '@snui/uni-src/components/sn-swipe-action/sn-swipe-action.vue';
import SnIcon from '@snui/uni-src/components/sn-icon/sn-icon.vue';
import { Bell, Eye, Trash } from '@snui/uni-src/components/sn-icon/sn-icon-set';

const both = ref<'left' | 'close' | 'right'>('close');
</script>

<template>
  <view class="sn-demo sn-demo--stack">
    <SnSwipeAction v-model="both">
      <view class="sw-card">
        <view class="sw-card__body">
          <text class="sw-card__title">左右都能滑</text>
          <text class="sw-card__snippet">状态：{{ both }}</text>
        </view>
      </view>

      <template #left>
        <view class="sw-pillbar sw-pillbar--left">
          <view class="sw-pill sw-pill--success">
            <view class="sw-pill__content sw-pill__content--left">
              <SnIcon :icon="Eye" :size="20" />
              <text class="sw-pill__label">已读</text>
            </view>
</view>
        </view>
      </template>

      <template #right>
        <view class="sw-pillbar">
          <view class="sw-pill sw-pill--soft">
            <view class="sw-pill__content">
              <SnIcon :icon="Bell" :size="20" />
              <text class="sw-pill__label">静音</text>
            </view>
</view>
          <view class="sw-pill sw-pill--danger">
            <view class="sw-pill__content">
              <SnIcon :icon="Trash" :size="20" />
              <text class="sw-pill__label">删除</text>
            </view>
</view>
        </view>
      </template>
    </SnSwipeAction>
  </view>
</template>

<style scoped>
.sn-demo--stack {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

/* 浮卡：表面由 demo 自绘，组件不画背景。 */
.sw-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 20rpx 24rpx;
  padding: 32rpx;
  border-radius: var(--sn-mp-radius-xl);
  background-color: var(--sn-mp-color-background-elevated);
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.08);
}

.sw-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.sw-card__title {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--sn-mp-color-text-primary);
}

.sw-card__snippet {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}

/* 右侧操作区右缘留 24rpx 缝隙露画布。 */
.sw-pillbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  padding-right: 24rpx;
}

/* 左侧操作区与右缘镜像。 */
.sw-pillbar--left {
  padding-right: 0;
  padding-left: 24rpx;
}

.sw-pill {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 136rpx;
  height: 132rpx;
  border-radius: var(--sn-mp-radius-full);
  color: var(--sn-mp-color-text-on-primary);
}

/* 图标 + 名称随遮挡距离渐显 / 渐隐（组件经 CSS var 发布进度，200ms 缓动跟手）。 */
.sw-pill__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  opacity: var(--sn-swipe-action-reveal-right, 1);
  transition: opacity 200ms ease-out;
}

/* 左侧钮消费 left 侧的进度（默认规则读的是 right，左开时会读成 0 而消失）。 */
.sw-pill__content--left {
  opacity: var(--sn-swipe-action-reveal-left, 1);
}

.sw-pill--success {
  background-color: var(--sn-mp-color-feedback-success);
}

.sw-pill--soft {
  background-color: var(--sn-mp-color-control-unchecked);
  color: var(--sn-mp-color-text-primary);
}

.sw-pill--danger {
  background-color: var(--sn-mp-color-feedback-danger);
}

.sw-pill__label {
  font-size: 22rpx;
}
</style>
