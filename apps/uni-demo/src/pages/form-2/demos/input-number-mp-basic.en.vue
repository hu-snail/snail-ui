<script setup lang="ts">
/** Demo: sn-input-number — Basic sn-input-number: min / max bounds, step and precision. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const qty = ref(3);
const price = ref(1.5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">min=1 / max=10 / step=1 (integer bounds)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="qty" :min="1" :max="10" />
        </view>
        <text class="sn-demo__meta">Quantity: {{ qty }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">step=0.1 + precision=1 (one decimal)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="price" :min="0" :max="10" :step="0.1" :precision="1" />
        </view>
        <text class="sn-demo__meta">Price: {{ price }}</text>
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

/* The stepper root declares `align-self: flex-start`, so a column's
 * `align-items: center` cannot centre it; centre on the row's main axis so
 * H5 / MP / App all agree. */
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
