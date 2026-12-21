<script setup lang="ts">
/** Demo: sn-input-number — 禁用（disabled）：default / primary 两种主题的禁用态。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const plain = ref(5);
const primary = ref(5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">default（禁用）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="plain" :min="0" :max="10" disabled />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">primary（禁用时保留主色并降低透明度）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="primary" :min="0" :max="10" theme="primary" disabled />
        </view>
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

/* 每个案例 = 说明 + 居中的计数器。 */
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
</style>
