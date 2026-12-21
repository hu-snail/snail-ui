<script setup lang="ts">
/** Demo: sn-input-number — 提交时机与输入属性：immediateChange=false / updateOnInit / inputType="number" / adjustPosition=false。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const deferred = ref(5);
const corrected = ref(0);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">immediateChange=false（只在失焦 / 按钮时提交）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="deferred" :min="0" :max="20" :immediate-change="false" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title"
          >updateOnInit（挂载即纠正越界值）+ inputType="number" + adjustPosition=false</text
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
        <text class="sn-demo__meta">挂载后被纠正为：{{ corrected }}</text>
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
