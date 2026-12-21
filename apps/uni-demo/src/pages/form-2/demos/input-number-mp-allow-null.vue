<script setup lang="ts">
/** Demo: sn-input-number — 可空输入（allowNull）：字段可留空，placeholder 兜底；加宽输入槽位。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const nullable = ref<string | number>('');
const wide = ref<string | number>('');
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">allowNull + placeholder（输入框可留空）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="nullable" :min="0" :max="99" allow-null placeholder="可留空" />
        </view>
        <text class="sn-demo__meta">当前值：{{ nullable === '' ? '（空）' : nullable }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">allowNull + inputWidth=120（加宽输入槽位）</text>
        <view class="sn-demo__control">
          <SnInputNumber
            v-model="wide"
            :min="0"
            :max="99"
            allow-null
            :input-width="120"
            placeholder="可留空"
          />
        </view>
        <text class="sn-demo__meta">当前值：{{ wide === '' ? '（空）' : wide }}</text>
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
