<script setup lang="ts">
/** Demo: sn-input-number — theme: default / primary / outline-split / outline (wot-ui v2 order) + circle pill with circular buttons (AUI additive, buttonColor for themable circles). */
import { ref } from 'vue';
import SnInputNumber from '@snui/uni-src/components/sn-input-number/sn-input-number.vue';

const a = ref(1);
const b = ref(2);
const c = ref(3);
const d = ref(4);
const e = ref(5);
const f = ref(6);
</script>

<template>
  <view class="sn-demo">
    <view class="sn-demo__grid">
      <SnInputNumber v-model="a" theme="default" />
      <SnInputNumber v-model="b" theme="primary" />
      <SnInputNumber v-model="c" theme="outline-split" />
      <SnInputNumber v-model="d" theme="outline" />
      <SnInputNumber v-model="e" theme="circle" />
      <SnInputNumber v-model="f" theme="circle" button-color="var(--sn-mp-color-action-primary)" />
    </view>
  </view>
</template>

<style scoped>
/* The MP-WEIXIN page-level `.demo-host[class]` rule flattens the scene root to
 * block flow — the grid lives on the inner view. Row-axis centring is immune to
 * the stepper root's `align-self`; narrow screens wrap and each line stays centred. */
.sn-demo__grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20rpx 32rpx;
}
</style>
