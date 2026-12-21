<script setup lang="ts">
/**
 * Demo: sn-image-preview (uni-end) — `selector` hit areas.
 * Per AUI-DOCS-016: imports the real @snui/uni sn-image-preview from its SFC source.
 */
import { ref } from 'vue';
import SnButton from '@snui/uni-src/components/sn-button/sn-button.vue';
import SnImagePreview from '@snui/uni-src/components/sn-image-preview/sn-image-preview.vue';
import SnImg from '@snui/uni-src/components/sn-img/sn-img.vue';

const preview = ref<{
  open: (options?: { images?: string[]; startPosition?: number }) => void;
  close: () => void;
  setActive: (index: number) => void;
} | null>(null);

const images = [
  'https://cdn.uviewui.com/uview/album/2.jpg',
  'https://cdn.uviewui.com/uview/album/3.jpg',
  'https://cdn.uviewui.com/uview/album/4.jpg',
];

const lastEvent = ref('—');
</script>

<template>
  <view class="sn-demo sn-demo--stack">
    <text class="sn-demo__meta">
      selector mode: every thumbnail below carries the `sn-demo__thumb` class, and
      `selector=".sn-demo__thumb"` asks uni.createSelectorQuery for their boxes on open() and lays
      transparent hit zones over them. Where the host lacks that capability (docs preview / unit
      tests) no zone is created and open() still works — use the buttons then.
    </text>

    <view class="sn-demo__thumbs">
      <view v-for="image in images" :key="image" class="sn-demo__thumb">
        <SnImg :src="image" :width="150" :height="150" mode="aspectFill" radius="8" />
      </view>
    </view>

    <view class="sn-demo__row">
      <SnButton size="small" @tap="preview?.open({ startPosition: 0 })"
        >Open from the first</SnButton
      >
      <SnButton size="small" @tap="preview?.open({ startPosition: 2 })"
        >Open from the third</SnButton
      >
    </view>
    <text class="sn-demo__meta">Latest event: {{ lastEvent }}</text>

    <SnImagePreview
      ref="preview"
      selector=".sn-demo__thumb"
      :images="images"
      :start-position="1"
      custom-class="sn-demo-contained"
      @open="lastEvent = 'open'"
      @close="lastEvent = 'close'"
    >
      <template #default>
        <view class="sn-demo__footer">
          <SnButton size="small" @tap="preview?.close()">Close</SnButton>
        </view>
      </template>
    </SnImagePreview>
  </view>
</template>

<style scoped>
.sn-demo--stack {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  width: 100%;
  align-items: flex-start;
}
.sn-demo__thumbs {
  display: flex;
  gap: 12rpx;
}
.sn-demo__thumb {
  overflow: hidden;
  border-radius: var(--sn-mp-radius-sm);
}
.sn-demo__row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.sn-demo__footer {
  display: flex;
  justify-content: center;
}
.sn-demo__meta {
  color: var(--sn-mp-color-text-tertiary);
  font-size: 24rpx;
  line-height: var(--sn-mp-font-line-height-normal);
}
/* Docs-preview only: the viewer root is `position: fixed`, which would cover the
 * whole docs page instead of the phone screen. Not needed in a real app. */
.sn-image-preview.sn-demo-contained {
  position: absolute;
}
</style>
