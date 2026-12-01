<script setup lang="ts">
/**
 * Demo: sn-checkbox — use inside Cell (CellGroup rows, whole row toggles).
 *
 * Title on the left, the tick on the right: the cell's value area hosts a
 * bare SnCheckbox (aria-label for a11y); tapping the row toggles via the
 * cell's click. The tick wrapper stops the tap so the checkbox's own toggle
 * never fights the row toggle.
 *
 * Two groups demo different selection types inline: `circle` (default ring)
 * and `square`. `button` paints its own chip border, which fights the cell
 * row structure, so it stays out of the cell scenario.
 */
import { ref } from 'vue';
import SnCell from '@snui/uni-src/components/sn-cell/sn-cell.vue';
import SnCellGroup from '@snui/uni-src/components/sn-cell/sn-cell-group.vue';
import SnCheckbox from '@snui/uni-src/components/sn-checkbox/sn-checkbox.vue';
import SnCheckboxGroup from '@snui/uni-src/components/sn-checkbox/sn-checkbox-group.vue';

const picked = ref<Array<string | number | boolean>>(['mail']);
const pickedSquare = ref<Array<string | number | boolean>>(['sms']);

const options = [
  { name: 'mail', title: 'Email', label: 'Daily digest · toggle anytime' },
  { name: 'sms', title: 'SMS', label: 'Critical alerts only' },
  { name: 'push', title: 'Push', label: 'Realtime to device' },
];

function toggleRow(name: string): void {
  picked.value = picked.value.includes(name)
    ? picked.value.filter((item) => item !== name)
    : [...picked.value, name];
}

function toggleRowSquare(name: string): void {
  pickedSquare.value = pickedSquare.value.includes(name)
    ? pickedSquare.value.filter((item) => item !== name)
    : [...pickedSquare.value, name];
}
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <SnCheckboxGroup v-model="picked">
      <SnCellGroup title="Notifications">
        <SnCell
          v-for="option in options"
          :key="option.name"
          :title="option.title"
          :label="option.label"
          clickable
          @click="toggleRow(option.name)"
        >
          <view @tap.stop>
            <SnCheckbox :name="option.name" :aria-label="option.title" />
          </view>
        </SnCell>
      </SnCellGroup>
    </SnCheckboxGroup>
    <text class="sn-demo__meta">Selected: {{ picked.join(', ') || '(none)' }}</text>

    <SnCheckboxGroup v-model="pickedSquare" type="square">
      <SnCellGroup title="type=&quot;square&quot;">
        <SnCell
          v-for="option in options"
          :key="option.name"
          :title="option.title"
          :label="option.label"
          clickable
          @click="toggleRowSquare(option.name)"
        >
          <view @tap.stop>
            <SnCheckbox :name="option.name" :aria-label="option.title" />
          </view>
        </SnCell>
      </SnCellGroup>
    </SnCheckboxGroup>
    <text class="sn-demo__meta">Selected: {{ pickedSquare.join(', ') || '(none)' }}</text>
  </view>
</template>

<style scoped>
.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}
</style>
