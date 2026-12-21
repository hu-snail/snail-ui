<script setup lang="ts">
/** Demo: sn-input-number — 取值规则与提交时机的组合示例：stepStrictly / allowNull / beforeChange / immediateChange / updateOnInit / adjustPosition / inputType。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const snapped = ref(0);
const nullable = ref<string | number>('');
const guarded = ref(5);
const lastGuard = ref('—');
const deferred = ref(5);
const corrected = ref(0);

/** 偶数才允许提交 —— 演示 beforeChange 拦截。 */
const evenOnly = (value: number | string) => {
  const numeric = Number(value);
  const allowed = Number.isFinite(numeric) && numeric % 2 === 0;
  lastGuard.value = allowed ? '已允许' : '只接受偶数';
  return allowed;
};
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__stack">
      <view class="sn-demo__case">
        <text class="sn-demo__title">stepStrictly + step=3（值吸附到 0/3/6/9…）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="snapped" :min="0" :max="20" :step="3" step-strictly />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">allowNull + placeholder（输入框可留空）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="nullable" :min="0" :max="99" allow-null placeholder="可留空" />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">beforeChange（只接受偶数）</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="guarded" :min="0" :max="20" :before-change="evenOnly" />
        </view>
        <text class="sn-demo__meta">守卫：{{ lastGuard }}</text>
      </view>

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
