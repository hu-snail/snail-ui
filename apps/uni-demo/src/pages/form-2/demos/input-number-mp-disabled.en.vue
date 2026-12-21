<script setup lang="ts">
/** Demo: sn-input-number — disabled: default and primary themes both block every interaction. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const plain = ref(5);
const primary = ref(5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">default (disabled)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="plain" :min="0" :max="10" disabled />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">primary (keeps its hue, dims instead)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="primary" :min="0" :max="10" theme="primary" disabled />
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

.sn-demo__title {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--sn-mp-color-text-secondary);
}
</style>
