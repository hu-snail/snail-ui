<script setup lang="ts">
/** Demo: sn-input-number — 圆角（round）：default / outline / primary 三种主题叠加 round 圆角胶囊。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const plain = ref(2);
const outline = ref(4);
const primary = ref(6);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">default + round</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="plain" :min="0" :max="10" round />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">outline + round</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="outline" :min="0" :max="10" theme="outline" round />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">primary + round</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="primary" :min="0" :max="10" theme="primary" round />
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
