<script setup lang="ts">
/** Demo: sn-input-number — 提交拦截（beforeChange）：同步只接受偶数 + 异步 600ms 校验。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const guarded = ref(5);
const lastGuard = ref('—');
const asyncGuarded = ref(5);
const asyncGuard = ref('—');

/** 偶数才允许提交 —— 演示 beforeChange 拦截。 */
const evenOnly = (value: number | string) => {
  const numeric = Number(value);
  const allowed = Number.isFinite(numeric) && numeric % 2 === 0;
  lastGuard.value = allowed ? '已允许' : '只接受偶数';
  return allowed;
};

/** 异步拦截：模拟 600ms 服务端校验，期间按钮点击不会提前写回。 */
const asyncEvenOnly = async (value: number | string) => {
  asyncGuard.value = '校验中…';
  await new Promise((resolve) => setTimeout(resolve, 600));
  const numeric = Number(value);
  const allowed = Number.isFinite(numeric) && numeric % 2 === 0;
  asyncGuard.value = allowed ? '已允许' : '异步拒绝：只接受偶数';
  return allowed;
};
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">beforeChange（同步：只接受偶数）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="guarded" :min="0" :max="20" :before-change="evenOnly" />
        </view>
        <text class="sn-demo__meta">守卫：{{ lastGuard }}</text>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title"
          >beforeChange（异步：600ms 后返回 Promise&lt;boolean&gt;）</text
        >
        <view class="sn-demo__control">
          <SnInputNumber v-model="asyncGuarded" :min="0" :max="20" :before-change="asyncEvenOnly" />
        </view>
        <text class="sn-demo__meta">异步守卫：{{ asyncGuard }}</text>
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
