<script setup lang="ts">
/** Demo: sn-checkbox — custom icon (the #icon slot replaces the built-in indicator). */
import { ref } from 'vue';
import SnCheckbox from '@snui/uni-src/components/sn-checkbox/sn-checkbox.vue';
import SnIcon from '@snui/uni-src/components/sn-icon/sn-icon.vue';
import { Star } from '@snui/uni-src/components/sn-icon/sn-icon-set';
import type { IconData } from '@snui/uni-src/components/sn-icon/sn-icon-types';

/** Filled star plate for the checked state (sn-icon renders `render: 'fill'`). */
const filledStar: IconData = {
  viewBox: '0 0 24 24',
  paths: ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
  render: 'fill',
};

const picked = ref<boolean>(true);
</script>

<template>
  <view class="sn-demo sn-demo--stack">
    <SnCheckbox v-model="picked">
      Custom icon
      <template #icon="{ isChecked }">
        <SnIcon
          class="star"
          :icon="isChecked ? filledStar : Star"
          :size="36"
          :color="isChecked ? 'var(--sn-mp-color-feedback-danger)' : 'var(--sn-mp-color-text-tertiary)'"
        />
      </template>
    </SnCheckbox>
  </view>
</template>

<style scoped>
.sn-demo--stack {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  align-items: stretch;
  width: 100%;
}
.star {
  margin-right: var(--sn-mp-spacing-2);
}
</style>
