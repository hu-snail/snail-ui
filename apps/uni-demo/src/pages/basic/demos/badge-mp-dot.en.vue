<script setup lang="ts">
/** Demo: sn-badge (uni-end) — dot badge (`is-dot`). */
import SnBadge from '@snui/uni-src/components/sn-badge/sn-badge.vue';
</script>

<template>
  <view class="sn-demo">
    <SnBadge is-dot>
      <view class="sn-demo-host">Dot</view>
    </SnBadge>
  </view>
</template>

<style scoped>
.sn-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
}
.sn-demo-host {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--sn-mp-radius-lg);
  background-color: var(--sn-mp-color-background-subtle);
  color: var(--sn-mp-color-text-secondary);
  font-size: 12px;
}
</style>
