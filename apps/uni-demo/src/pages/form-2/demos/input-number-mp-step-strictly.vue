<script setup lang="ts">
/** Demo: sn-input-number — 步进吸附（stepStrictly）：整数与小数步长都吸附到步进网格，带边界时修正到最近合法倍数。 */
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
        <text class="sn-demo__title">stepStrictly + step=3（值吸附到 0/3/6/9…）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="snapped" :min="0" :max="20" :step="3" step-strictly />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">stepStrictly + step=2 + min=3 + max=15（1 → 4，17 → 14）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="bounded" :min="3" :max="15" :step="2" step-strictly />
        </view>
        <text class="sn-demo__meta">修正后：{{ bounded }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">stepStrictly + step=0.5 + precision=1（吸附到 0/0.5/1…）</text>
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
        <text class="sn-demo__meta">吸附后：{{ decimal }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
/* MP-WEIXIN 页面级 `.demo-host[class]` 规则会把场景根拍平成块流 —— 栈布局落在
 * 内层 view 上（同 toast demo）。 */
.sn-demo__stack {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* 每个案例 = 说明 + 居中的计数器（+ 结果行）。 */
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
