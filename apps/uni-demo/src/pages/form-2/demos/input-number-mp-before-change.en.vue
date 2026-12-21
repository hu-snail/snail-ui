<script setup lang="ts">
/** Demo: sn-input-number — commit veto (beforeChange): synchronous even-only guard + a 600ms async guard. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const guarded = ref(5);
const lastGuard = ref('—');
const asyncGuarded = ref(5);
const asyncGuard = ref('—');

/** Even numbers only — demonstrates the beforeChange veto. */
const evenOnly = (value: number | string) => {
  const numeric = Number(value);
  const allowed = Number.isFinite(numeric) && numeric % 2 === 0;
  lastGuard.value = allowed ? 'Allowed' : 'Even numbers only';
  return allowed;
};

/** Async veto: a 600ms server-style check; the value commits only after it resolves. */
const asyncEvenOnly = async (value: number | string) => {
  asyncGuard.value = 'Checking…';
  await new Promise((resolve) => setTimeout(resolve, 600));
  const numeric = Number(value);
  const allowed = Number.isFinite(numeric) && numeric % 2 === 0;
  asyncGuard.value = allowed ? 'Allowed' : 'Rejected: even numbers only';
  return allowed;
};
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">beforeChange (sync: even numbers only)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="guarded" :min="0" :max="20" :before-change="evenOnly" />
        </view>
        <text class="sn-demo__meta">Guard: {{ lastGuard }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">beforeChange (async: Promise&lt;boolean&gt; after 600ms)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="asyncGuarded" :min="0" :max="20" :before-change="asyncEvenOnly" />
        </view>
        <text class="sn-demo__meta">Async guard: {{ asyncGuard }}</text>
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
