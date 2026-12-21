<script setup lang="ts">
/** Demo: sn-input-number — independently disabling the field and each button: disableInput / disableMinus / disablePlus / withoutInput / inputWidth. */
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
        <text class="sn-demo__title">disableInput (locks the field only; buttons still work)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="noInput" :min="0" :max="20" disable-input />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">disableMinus (minus button only)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="noMinus" :min="0" :max="20" disable-minus />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">disablePlus (plus button only)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="noPlus" :min="0" :max="20" disable-plus />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">withoutInput (buttons only)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="buttonsOnly" :min="0" :max="20" without-input />
        </view>
      </view>

      <view class="sn-demo__case">
        <text class="sn-demo__title">inputWidth (a number is an rpx design value)</text>
        <view class="sn-demo__control">
          <SnInputNumber v-model="wide" :min="0" :max="20" :input-width="120" />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
/* The MP-WEIXIN page-level `.demo-host[class]` rule outranks the demo root's
 * scoped rule and flattens it to block flow — the stack must live on an inner
 * view (same fix as the toast demos). */
.sn-demo__stack {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* One case = caption + centred stepper. */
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
