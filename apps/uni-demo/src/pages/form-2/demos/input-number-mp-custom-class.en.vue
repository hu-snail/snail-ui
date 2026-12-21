<script setup lang="ts">
/** Demo: sn-input-number — the customClass / customStyle mount points, alone and combined. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const a = ref(2);
const b = ref(4);
const c = ref(6);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">customClass</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="a" :min="0" :max="10" custom-class="sn-demo__stepper" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">customStyle</text>
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="b"
            :min="0"
            :max="10"
            custom-style="padding: 8rpx; border-radius: var(--sn-mp-radius-lg); background-color: var(--sn-mp-color-background-soft);"
          />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">customClass + customStyle</text>
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="c"
            :min="0"
            :max="10"
            custom-class="sn-demo__stepper"
            custom-style="padding: 8rpx; border-radius: var(--sn-mp-radius-lg); background-color: var(--sn-mp-color-background-soft);"
          />
        </view>
        <text class="sn-demo__meta">Class border + inline radius / fill stack together</text>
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

.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
  text-align: center;
}

.sn-demo__stepper {
  border: 1rpx solid var(--sn-mp-color-border-default);
  border-radius: var(--sn-mp-radius-md);
}
</style>
