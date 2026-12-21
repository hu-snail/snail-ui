<script setup lang="ts">
/** Demo: sn-input-number — 数字滚动动画（animation）：四种主题共用同一套滚动层，增加向上翻、减少向下翻。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const plain = ref(10);
const primary = ref(10);
const circle = ref(10);
const outline = ref(10);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <text class="sn-demo__intro">点 +/- 触发滚动：增加向上翻，减少向下翻。</text>

      <view class="sn-demo__case">
        <text class="sn-demo__title">default（当前值：{{ plain }}）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="plain" :min="0" :max="20" animation />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">primary（当前值：{{ primary }}）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="primary" :min="0" :max="20" theme="primary" animation />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">circle（当前值：{{ circle }}）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="circle" :min="0" :max="20" theme="circle" animation />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">outline（当前值：{{ outline }}）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="outline" :min="0" :max="20" theme="outline" animation />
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

.sn-demo__intro {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}

.sn-demo__title {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--sn-mp-color-text-secondary);
}
</style>
