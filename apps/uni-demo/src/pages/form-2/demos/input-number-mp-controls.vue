<script setup lang="ts">
/** Demo: sn-input-number — 按钮与输入框的独立开关：disableInput / disableMinus / disablePlus / withoutInput / inputWidth。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const noInput = ref(5);
const noMinus = ref(5);
const noPlus = ref(5);
const buttonsOnly = ref(5);
const wide = ref(5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">disableInput（只锁输入框，按钮仍可用）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="noInput" :min="0" :max="20" disable-input />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">disableMinus（只锁减号）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="noMinus" :min="0" :max="20" disable-minus />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">disablePlus（只锁加号）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="noPlus" :min="0" :max="20" disable-plus />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">withoutInput（只留加减按钮）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="buttonsOnly" :min="0" :max="20" without-input />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">inputWidth（数字按 rpx 设计值）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="wide" :min="0" :max="20" :input-width="120" />
        </view>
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
