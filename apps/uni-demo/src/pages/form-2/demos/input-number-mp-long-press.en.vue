<script setup lang="ts">
/** Demo: sn-input-number — long-press repeat (longPress): holding a button keeps stepping; step decides the stride. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const step1 = ref(0);
const step10 = ref(0);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">step=1 (hold to keep +1)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="step1" :min="0" :max="100" long-press />
        </view>
        <text class="sn-demo__meta">Value: {{ step1 }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">step=10 (hold to jump by ten)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="step10" :min="0" :max="100" :step="10" long-press />
        </view>
        <text class="sn-demo__meta">Value: {{ step10 }}</text>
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

/* One case = caption + centred stepper (+ result line). */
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

.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
  text-align: center;
}
</style>
