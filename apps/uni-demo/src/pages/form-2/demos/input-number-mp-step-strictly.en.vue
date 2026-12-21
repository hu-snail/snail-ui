<script setup lang="ts">
/** Demo: sn-input-number — step snapping (stepStrictly): integer and decimal steps both snap to the step grid; bounds correct to the nearest legal multiple. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const snapped = ref(0);
const bounded = ref(1);
const decimal = ref(1);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">stepStrictly + step=3 (values snap to 0/3/6/9…)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="snapped" :min="0" :max="20" :step="3" step-strictly />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">stepStrictly + step=2 + min=3 + max=15 (1 → 4, 17 → 14)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="bounded" :min="3" :max="15" :step="2" step-strictly />
        </view>
        <text class="sn-demo__meta">Corrected: {{ bounded }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title"
          >stepStrictly + step=0.5 + precision=1 (snaps to 0/0.5/1…)</text
        >
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="decimal"
            :min="0"
            :max="5"
            :step="0.5"
            :precision="1"
            step-strictly
          />
        </view>
        <text class="sn-demo__meta">Snapped: {{ decimal }}</text>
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
