<script setup lang="ts">
/** Demo: sn-input-number — rounded (round): default / outline / primary themes as pills. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const plain = ref(2);
const outline = ref(4);
const primary = ref(6);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">default + round</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="plain" :min="0" :max="10" round />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">outline + round</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="outline" :min="0" :max="10" theme="outline" round />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">primary + round</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="primary" :min="0" :max="10" theme="primary" round />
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
