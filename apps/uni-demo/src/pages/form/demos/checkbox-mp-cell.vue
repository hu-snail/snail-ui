<script setup lang="ts">
/**
 * Demo: sn-checkbox — 结合 Cell 使用（CellGroup 行内复选，整行可点）。
 *
 * 左标题 + 右勾选：cell 的 value 区放 SnCheckbox（无文案、aria-label 兜底），
 * 点整行由 cell 的 click 切换选中；点勾本身用 @tap.stop 阻止冒泡，避免
 * 勾自带的 toggle 与整行 toggle 相互抵消。
 *
 * 两个分组分别走 type="circle"（默认圆环勾）与 type="dot"（方块勾），
 * 展示 Cell 行内不同选择类型；type="button" 整行成 chip 形态，与 cell 行
 * 结构冲突（组件自己画边框），不放 cell 场景。
 */
import { ref } from 'vue';
import SnCell from '@snui/uni-src/components/sn-cell/sn-cell.vue';
import SnCellGroup from '@snui/uni-src/components/sn-cell/sn-cell-group.vue';
import SnCheckbox from '@snui/uni-src/components/sn-checkbox/sn-checkbox.vue';
import SnCheckboxGroup from '@snui/uni-src/components/sn-checkbox/sn-checkbox-group.vue';

const picked = ref<Array<string | number | boolean>>(['mail']);
const pickedSquare = ref<Array<string | number | boolean>>(['sms']);

const options = [
  { name: 'mail', title: '邮件通知', label: '每日摘要 · 可随时关闭' },
  { name: 'sms', title: '短信通知', label: '仅重要提醒' },
  { name: 'push', title: '推送通知', label: '实时推送到设备' },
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
      <SnCellGroup title="通知设置">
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
    <text class="sn-demo__meta">已选：{{ picked.join('、') || '（无）' }}</text>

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
    <text class="sn-demo__meta">已选：{{ pickedSquare.join('、') || '（无）' }}</text>
  </view>
</template>

<style scoped>
.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}
</style>
