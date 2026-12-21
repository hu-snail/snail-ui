<script setup lang="ts">
/**
 * Demo: sn-scratchcard (uni-end) — Scratch threshold: `ratio` (0.3 vs 0.9).
 */
import { ref } from 'vue';
import SnScratchcard from '@snui/uni-src/components/sn-scratchcard/sn-scratchcard.vue';

const easyRef = ref<InstanceType<typeof SnScratchcard> | null>(null);
const hardRef = ref<InstanceType<typeof SnScratchcard> | null>(null);

function resetAll(): void {
  easyRef.value?.reset();
  hardRef.value?.reset();
}
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <text class="sn-demo__title"
      >ratio threshold: 0.3 opens easily vs 0.9 needs a full scratch</text
    >
    <view class="scratch-pair">
      <SnScratchcard
        ref="easyRef"
        title="Low threshold"
        :ratio="0.3"
        custom-style="width: 320rpx; height: 180rpx"
      >
        <view class="prize-slot">
          <text class="prize-slot__text">Reveals at 30%</text>
        </view>
      </SnScratchcard>
      <SnScratchcard
        ref="hardRef"
        title="High threshold"
        :ratio="0.9"
        custom-style="width: 320rpx; height: 180rpx"
      >
        <view class="prize-slot">
          <text class="prize-slot__text">Reveals at 90%</text>
        </view>
      </SnScratchcard>
    </view>

    <view class="scratch-actions">
      <view class="scratch-actions__btn" hover-class="scratch-actions__btn--down" @tap="resetAll">
        <text class="scratch-actions__btn-text">Reset all</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.scratch-pair {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--sn-mp-spacing-3);
}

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
