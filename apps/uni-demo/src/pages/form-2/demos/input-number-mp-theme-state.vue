<script setup lang="ts">
/** Demo: sn-input-number — 主题与状态综合：default / primary / outline-split / outline 四种主题；round 圆角；disabled 拦掉全部交互；longPress 按住连续加减。 */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const a = ref(1);
const b = ref(2);
const c = ref(3);
const d = ref(4);
const e = ref(0);
const f = ref(5);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__grid">
      <SnInputNumber v-model="a" theme="default" />
      <SnInputNumber v-model="b" theme="primary" round />
      <SnInputNumber v-model="c" theme="outline-split" />
      <SnInputNumber v-model="d" theme="outline" />
      <SnInputNumber v-model="e" :min="0" :max="100" long-press />
      <SnInputNumber v-model="f" :min="0" :max="10" disabled />
    </view>
  </view>
</template>

<style scoped>
/* MP-WEIXIN 页面级 `.demo-host[class]` 规则会把场景根拍平成块流 —— 网格落在
 * 内层 view 上：行向 justify-content 居中不受计数器根节点 `align-self` 影响，
 * 窄屏自动换行且每一行整体居中。 */
.sn-demo__grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20rpx 32rpx;
}
</style>
