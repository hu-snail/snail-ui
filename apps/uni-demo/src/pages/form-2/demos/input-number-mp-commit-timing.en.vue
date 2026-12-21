<script setup lang="ts">
/** Demo: sn-input-number — commit timing and input attrs: immediateChange=false / updateOnInit / inputType="number" / adjustPosition=false. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const deferred = ref(5);
const corrected = ref(0);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">immediateChange=false (commits on blur / button only)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="deferred" :min="0" :max="20" :immediate-change="false" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title"
          >updateOnInit (corrects an out-of-range value on mount) + inputType="number" +
          adjustPosition=false</text
        >
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="corrected"
            :min="0"
            :max="10"
            :step="5"
            update-on-init
            input-type="number"
            :adjust-position="false"
          />
        </view>
        <text class="sn-demo__meta">Corrected to {{ corrected }} on mount</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
/* The MP-WEIXIN page-level `.demo-host[class]` rule outranks the demo root's
 * scoped rule and flattens it to block flow — the stack must live on an inner
 * view (same fix as the toast demos). */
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
