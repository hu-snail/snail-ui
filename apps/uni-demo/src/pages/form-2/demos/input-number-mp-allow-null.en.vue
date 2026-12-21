<script setup lang="ts">
/** Demo: sn-input-number — nullable input (allowNull): the field may stay empty; placeholder covers it, optionally with a wider field. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const nullable = ref<string | number>('');
const wide = ref<string | number>('');
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">allowNull + placeholder (the field may stay empty)</text>
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="nullable"
            :min="0"
            :max="99"
            allow-null
            placeholder="May be empty"
          />
        </view>
        <text class="sn-demo__meta">Value: {{ nullable === '' ? '(empty)' : nullable }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">allowNull + inputWidth=120 (wider field)</text>
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="wide"
            :min="0"
            :max="99"
            allow-null
            :input-width="120"
            placeholder="May be empty"
          />
        </view>
        <text class="sn-demo__meta">Value: {{ wide === '' ? '(empty)' : wide }}</text>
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
