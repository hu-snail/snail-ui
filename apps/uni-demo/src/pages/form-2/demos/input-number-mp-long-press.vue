<script setup lang="ts">
/** Demo: sn-input-number — 长按连加（longPress）：按住按钮连续加减，step 决定每次进位大小。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const step1 = ref(0);
const step10 = ref(0);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">step=1（按住连续 +1）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="step1" :min="0" :max="100" long-press />
        </view>
        <text class="sn-demo__meta">当前值：{{ step1 }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">step=10（按住快速进位）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="step10" :min="0" :max="100" :step="10" long-press />
        </view>
        <text class="sn-demo__meta">当前值：{{ step10 }}</text>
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
