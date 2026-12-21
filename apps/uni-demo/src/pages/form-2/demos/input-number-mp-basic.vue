<script setup lang="ts">
/** Demo: sn-input-number — sn-input-number 基础计数器：min / max 边界、step 步进、precision 精度。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const qty = ref(3);
const price = ref(1.5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">min=1 / max=10 / step=1（整数边界）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="qty" :min="1" :max="10" />
        </view>
        <text class="sn-demo__meta">当前数量：{{ qty }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">step=0.1 + precision=1（保留一位小数）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="price" :min="0" :max="10" :step="0.1" :precision="1" />
        </view>
        <text class="sn-demo__meta">当前价格：{{ price }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
/* MP-WEIXIN 页面级 `.demo-host[class]` 规则特异性高于 demo 根的 scoped 规则，
 * 会把场景根拍平成块流 —— 栈布局必须落在内层 view 上（同 toast demo）。 */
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

/* 计数器根节点声明了 `align-self: flex-start`，列向 align-items 居中压不住它；
 * 用行向 justify-content 居中，H5 / MP / App 三端一致。 */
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
