<script setup lang="ts">
/** Demo: sn-input-number — 尺寸（size，AUI 追加）：mini / tiny / small / medium / large 五档，动作按钮、字段、字号与图标同步缩放。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const mini = ref(1);
const tiny = ref(2);
const small = ref(3);
const medium = ref(4);
const large = ref(5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">mini</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="mini" :min="0" :max="10" size="mini" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">tiny</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="tiny" :min="0" :max="10" size="tiny" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">small</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="small" :min="0" :max="10" size="small" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">medium（默认）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="medium" :min="0" :max="10" size="medium" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">large</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="large" :min="0" :max="10" size="large" />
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
