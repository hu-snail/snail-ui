<script setup lang="ts">
/** Demo: sn-input-number — rolling number animation (`animation`) across four themes; the same roll layer rolls up on increase and down on decrease. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const plain = ref(10);
const primary = ref(10);
const circle = ref(10);
const outline = ref(10);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <text class="sn-demo__intro">Tap +/- to roll: up on increase, down on decrease.</text>

      <view class="sn-demo__case">
        <text class="sn-demo__title">default (current: {{ plain }})</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="plain" :min="0" :max="20" animation />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">primary (current: {{ primary }})</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="primary" :min="0" :max="20" theme="primary" animation />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">circle (current: {{ circle }})</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="circle" :min="0" :max="20" theme="circle" animation />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">outline (current: {{ outline }})</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="outline" :min="0" :max="20" theme="outline" animation />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
/* The MP-WEIXIN page-level `.demo-host[class]` rule flattens the scene root to
 * block flow — the stack must live on an inner view (same fix as the toast demos). */
.sn-demo__stack {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* One case = caption + centred stepper. */
.sn-demo__case {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.sn-demo__control {
  display: flex;
  justify-content: center;
}

.sn-demo__intro {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}

.sn-demo__title {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--sn-mp-color-text-secondary);
}
</style>
