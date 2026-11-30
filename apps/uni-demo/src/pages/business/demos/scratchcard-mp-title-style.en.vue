<script setup lang="ts">
/**
 * Demo: sn-scratchcard (uni-end) — Title styling: title-size / title-color.
 */
import { ref } from 'vue';
import SnScratchcard from '@snui/uni-src/components/sn-scratchcard/sn-scratchcard.vue';

const titleRef = ref<InstanceType<typeof SnScratchcard> | null>(null);

function resetAll(): void {
  titleRef.value?.reset();
}
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <text class="sn-demo__title">Title font size & color</text>
    <SnScratchcard
      ref="titleRef"
      title="Thanks for playing"
      :title-size="32"
      title-color="rgba(255, 255, 255, 0.92)"
      cover-color="#4C5BD4"
      custom-style="width: 100%; height: 180rpx"
    >
      <view class="prize-slot">
        <text class="prize-slot__text">Dark cover + white title</text>
      </view>
    </SnScratchcard>

    <view class="scratch-actions">
      <view class="scratch-actions__btn" hover-class="scratch-actions__btn--down" @tap="resetAll">
        <text class="scratch-actions__btn-text">Reset</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.prize-slot {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.prize-slot__text {
  color: var(--sn-mp-color-text-primary);
  font-size: var(--sn-mp-font-size-sm);
}

.scratch-actions {
  display: flex;
  flex-direction: row;
  justify-content: center;
}

.scratch-actions__btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 14rpx 48rpx;
  border-radius: var(--sn-mp-radius-xl);
  background-color: var(--sn-mp-color-background-subtle);
}

.scratch-actions__btn--down {
  opacity: 0.8;
}

.scratch-actions__btn-text {
  color: var(--sn-mp-color-text-primary);
  font-size: var(--sn-mp-font-size-sm);
}

.sn-demo__title {
  font-size: var(--sn-mp-font-size-sm);
  font-weight: var(--sn-mp-font-weight-semibold);
  color: var(--sn-mp-color-text-secondary);
}
</style>
