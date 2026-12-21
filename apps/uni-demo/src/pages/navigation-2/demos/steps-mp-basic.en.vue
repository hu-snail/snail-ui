<script setup lang="ts">
/** Demo: sn-steps — basic step indicator. */
import { ref } from 'vue';
import SnSteps from '@snui/uni-src/components/sn-steps/sn-steps.vue';
import SnStep from '@snui/uni-src/components/sn-steps/sn-step.vue';

const active = ref(1);
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <SnSteps :active="active" align-center>
      <SnStep title="Order placed" description="Submitted" />
      <SnStep title="Shipped" description="In progress" />
      <SnStep title="Delivered" description="Pending" />
    </SnSteps>
    <view class="sn-demo__actions">
      <text class="sn-demo__button" @tap="active = Math.max(0, active - 1)">Back</text>
      <text class="sn-demo__button" @tap="active = Math.min(2, active + 1)">Next</text>
    </view>
  </view>
</template>

<style scoped>
.sn-demo--column {
  display: flex;
  flex-direction: column;
  width: 100%;
}
/* MP / App drop flex gap: spacing rides on margins (§116). */
.sn-demo__actions {
  display: flex;
  flex-direction: row;
  margin-top: 12px;
}
.sn-demo__button {
  margin-right: 8px;
  padding: 6px 12px;
  border: 1px solid var(--sn-mp-color-border-default);
  border-radius: var(--sn-mp-radius-sm);
  font-size: 24rpx;
  color: var(--sn-mp-color-text-primary);
}
</style>
