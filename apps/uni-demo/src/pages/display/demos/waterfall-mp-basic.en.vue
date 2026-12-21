<script setup lang="ts">
/**
 * Demo: sn-waterfall (uni-end) — English shadow of waterfall-mp-basic.
 * Per AUI-DOCS-016: imports the real @snui/uni components from their SFC
 * source. Photos are fixed-ratio seeds so the pack is reproducible.
 */
import SnWaterfall from '@snui/uni-src/components/sn-waterfall/sn-waterfall.vue';
import SnImg from '@snui/uni-src/components/sn-img/sn-img.vue';

interface Photo {
  id: string;
  title: string;
  /** Natural size — lets the wall reserve the aspect ratio before the bytes land. */
  width: number;
  height: number;
}

const photos: Photo[] = [
  { id: 'a', title: 'Trail', width: 400, height: 600 },
  { id: 'b', title: 'Sealine', width: 400, height: 300 },
  { id: 'c', title: 'Bookshop', width: 400, height: 520 },
  { id: 'd', title: 'Morning market', width: 400, height: 400 },
  { id: 'e', title: 'After rain', width: 400, height: 640 },
  { id: 'f', title: 'Long street', width: 400, height: 260 },
];
</script>

<template>
  <view class="sn-demo sn-demo--stack">
    <SnWaterfall :columns="2" :column-gap="16" :row-gap="16">
      <view v-for="photo in photos" :key="photo.id" class="wall-card">
        <SnImg
          :src="`https://cdn.uviewui.com/uview/album/${([...String(photo.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % 10) + 1}.jpg`"
          mode="widthFix"
          width="100%"
        />
        <text class="wall-card__title">{{ photo.title }}</text>
      </view>
    </SnWaterfall>
    <text class="sn-demo__caption"
      >Two-column waterfall — a tall item no longer pushes its neighbour down; column order equals
      slot order</text
    >
  </view>
</template>

<style scoped>
.sn-demo--stack {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.sn-demo__caption {
  color: var(--sn-mp-color-text-tertiary);
  font-size: var(--sn-mp-font-size-xs);
  line-height: var(--sn-mp-font-line-height-normal);
}
.wall-card {
  display: flex;
  flex-direction: column;
  background-color: var(--sn-mp-color-background-elevated);
  border-radius: var(--sn-mp-radius-lg);
  overflow: hidden;
}
.wall-card__title {
  padding: 12rpx 16rpx 16rpx;
  color: var(--sn-mp-color-text-secondary);
  font-size: var(--sn-mp-font-size-sm);
  line-height: var(--sn-mp-font-line-height-normal);
}
</style>
