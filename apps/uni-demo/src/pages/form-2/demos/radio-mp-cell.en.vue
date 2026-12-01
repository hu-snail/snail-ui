<script setup lang="ts">
/**
 * Demo: sn-radio — use inside Cell (CellGroup rows, whole row selects).
 *
 * Title on the left, the ring on the right: the cell's value area hosts a
 * bare SnRadio (aria-label for a11y); tapping the row selects. The ring
 * wrapper stops the tap so row and ring never double-fire.
 *
 * Two groups demo different selection types inline: `circle` (default ring)
 * and `square`. `button` paints its own chip border, which fights the cell
 * row structure, so it stays out of the cell scenario.
 */
import { ref } from 'vue';
import SnCell from '@snui/uni-src/components/sn-cell/sn-cell.vue';
import SnCellGroup from '@snui/uni-src/components/sn-cell/sn-cell-group.vue';
import SnRadio from '@snui/uni-src/components/sn-radio/sn-radio.vue';
import SnRadioGroup from '@snui/uni-src/components/sn-radio/sn-radio-group.vue';

const plan = ref<string | number | boolean | undefined>('pro');
const planSquare = ref<string | number | boolean | undefined>('basic');

const options = [
  { value: 'basic', title: 'Basic', label: 'Solo · 1 workspace' },
  { value: 'pro', title: 'Pro', label: 'Teams · 10 workspaces' },
  { value: 'enterprise', title: 'Enterprise', label: 'Self-hosted · priority support' },
];
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <SnRadioGroup v-model="plan">
      <SnCellGroup title="Choose a plan">
        <SnCell
          v-for="option in options"
          :key="option.value"
          :title="option.title"
          :label="option.label"
          clickable
          @click="plan = option.value"
        >
          <view @tap.stop>
            <SnRadio :value="option.value" :aria-label="option.title" />
          </view>
        </SnCell>
      </SnCellGroup>
    </SnRadioGroup>
    <text class="sn-demo__meta">Selected: {{ plan }}</text>

    <SnRadioGroup v-model="planSquare" type="square">
      <SnCellGroup title="type=&quot;square&quot;">
        <SnCell
          v-for="option in options"
          :key="option.value"
          :title="option.title"
          :label="option.label"
          clickable
          @click="planSquare = option.value"
        >
          <view @tap.stop>
            <SnRadio :value="option.value" :aria-label="option.title" />
          </view>
        </SnCell>
      </SnCellGroup>
    </SnRadioGroup>
    <text class="sn-demo__meta">Selected: {{ planSquare }}</text>
  </view>
</template>

<style scoped>
.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}
</style>
