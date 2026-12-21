<script setup lang="ts">
/** Demo: sn-input-number — size presets (AUI additive): mini / tiny / small / medium / large; actions, field, font and glyph scale together. */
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
        <text class="sn-demo__title">medium (default)</text>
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
/* The MP-WEIXIN page-level `.demo-host[class]` rule flattens the scene root to
 * block flow — the stack must live on an inner view (same fix as the toast demos). */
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
