<script setup lang="ts">
/** Demo: sn-input-number — combined value rules and commit timing: stepStrictly / allowNull / beforeChange / immediateChange / updateOnInit / adjustPosition / inputType. */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const snapped = ref(0);
const nullable = ref<string | number>('');
const guarded = ref(5);
const lastGuard = ref('—');
const deferred = ref(5);
const corrected = ref(0);

/** Even numbers only — demonstrates the beforeChange veto. */
const evenOnly = (value: number | string) => {
  const numeric = Number(value);
  const allowed = Number.isFinite(numeric) && numeric % 2 === 0;
  lastGuard.value = allowed ? 'Allowed' : 'Even numbers only';
  return allowed;
};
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
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">beforeChange (even numbers only)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="guarded" :min="0" :max="20" :before-change="evenOnly" />
        </view>
        <text class="sn-demo__meta">Guard: {{ lastGuard }}</text>
      </view>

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
