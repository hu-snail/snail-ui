<script setup lang="ts">
/** Demo: sn-radio — 指示器位置与选中态（indicatorPlacement / checkedStyle / markerShape）。 */
import { ref } from 'vue';
import SnRadio from '@snui/uni-src/components/sn-radio/sn-radio.vue';
import SnRadioGroup from '@snui/uni-src/components/sn-radio/sn-radio-group.vue';

const topRight = ref<string | number | boolean | undefined>('a');
const topLeft = ref<string | number | boolean | undefined>('a');
const bottomRight = ref<string | number | boolean | undefined>('a');
const none = ref<string | number | boolean | undefined>('a');
const borderOnly = ref<string | number | boolean | undefined>('a');
const fillOnly = ref<string | number | boolean | undefined>('a');
const check = ref<string | number | boolean | undefined>('a');
const roundedTick = ref<string | number | boolean | undefined>('a');
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <text class="sn-demo__title"
      >markerShape="check"(checked = solid theme fill + white check)</text
    >
    <SnRadioGroup v-model="check" marker-shape="check">
      <SnRadio value="a">Plan A</SnRadio>
      <SnRadio value="b">Plan B</SnRadio>
    </SnRadioGroup>

    <text class="sn-demo__title">indicatorPlacement="top-right"(card default)</text>
    <SnRadioGroup v-model="topRight" variant="card" indicator-placement="top-right">
      <SnRadio value="a">Plan A</SnRadio>
      <SnRadio value="b">Plan B</SnRadio>
    </SnRadioGroup>

    <text class="sn-demo__title">indicatorPlacement="top-left"</text>
    <SnRadioGroup v-model="topLeft" variant="card" indicator-placement="top-left">
      <SnRadio value="a">Plan A</SnRadio>
      <SnRadio value="b">Plan B</SnRadio>
    </SnRadioGroup>

    <text class="sn-demo__title">indicatorPlacement="bottom-right"</text>
    <SnRadioGroup v-model="bottomRight" variant="card" indicator-placement="bottom-right">
      <SnRadio value="a">Plan A</SnRadio>
      <SnRadio value="b">Plan B</SnRadio>
    </SnRadioGroup>

    <text class="sn-demo__title">tickStyle="rounded" (rounded fold)</text>
    <SnRadioGroup v-model="roundedTick" variant="card" tick-style="rounded">
      <SnRadio value="a">Plan A</SnRadio>
      <SnRadio value="b">Plan B</SnRadio>
    </SnRadioGroup>

    <text class="sn-demo__title">indicatorPlacement="none"(card state only)</text>
    <SnRadioGroup v-model="none" variant="card" indicator-placement="none">
      <SnRadio value="a">Plan A</SnRadio>
      <SnRadio value="b">Plan B</SnRadio>
    </SnRadioGroup>

    <text class="sn-demo__title">checkedStyle="border" / "fill"</text>
    <SnRadioGroup v-model="borderOnly" variant="card" checked-style="border">
      <SnRadio value="a">Border only</SnRadio>
    </SnRadioGroup>
    <SnRadioGroup v-model="fillOnly" variant="card" checked-style="fill">
      <SnRadio value="a">Fill only</SnRadio>
    </SnRadioGroup>
  </view>
</template>

<style scoped>
.sn-demo__title {
  font-size: var(--sn-mp-font-size-sm);
  font-weight: var(--sn-mp-font-weight-semibold);
  color: var(--sn-mp-color-text-secondary);
}
</style>
