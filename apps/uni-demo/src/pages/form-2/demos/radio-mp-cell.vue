<script setup lang="ts">
/**
 * Demo: sn-radio — 结合 Cell 使用（CellGroup 行内单选，整行可点）。
 *
 * 左标题 + 右圆环：cell 的 value 区放 SnRadio（无文案、aria-label 兜底），
 * 点整行选中；点圆环本身用 @tap.stop 阻止冒泡，避免行点击与环点击重复触发。
 *
 * 两个分组分别走 type="circle"（默认圆环）与 type="square"（方形环），
 * 展示 Cell 行内不同选择类型；type="button" 整行成 chip 形态，与 cell 行
 * 结构冲突（组件自己画边框），不放 cell 场景。
 */
import { ref } from 'vue';
import SnCell from '@snui/uni-src/components/sn-cell/sn-cell.vue';
import SnCellGroup from '@snui/uni-src/components/sn-cell/sn-cell-group.vue';
import SnRadio from '@snui/uni-src/components/sn-radio/sn-radio.vue';
import SnRadioGroup from '@snui/uni-src/components/sn-radio/sn-radio-group.vue';

const plan = ref<string | number | boolean | undefined>('pro');
const planSquare = ref<string | number | boolean | undefined>('basic');

const options = [
  { value: 'basic', title: '基础版', label: '个人项目 · 1 个空间' },
  { value: 'pro', title: '专业版', label: '团队协作 · 10 个空间' },
  { value: 'enterprise', title: '企业版', label: '私有部署 · 专属支持' },
];
</script>

<template>
  <view class="sn-demo sn-demo--column">
    <SnRadioGroup v-model="plan">
      <SnCellGroup title="套餐选择">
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
    <text class="sn-demo__meta">已选：{{ plan }}</text>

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
    <text class="sn-demo__meta">已选：{{ planSquare }}</text>
  </view>
</template>

<style scoped>
.sn-demo__meta {
  font-size: 24rpx;
  color: var(--sn-mp-color-text-tertiary);
}
</style>
