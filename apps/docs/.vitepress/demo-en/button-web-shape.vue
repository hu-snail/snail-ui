<script setup lang="ts">
/**
 * Demo: SnButton (Web) — block & round.
 * Per AUI-DOCS-016: imports the real @snui/vue-web SnButton.
 */
import { SnButton } from '@snui/vue-web';
</script>

<template>
  <div class="sn-demo">
    <SnButton block type="primary">Block button</SnButton>
    <SnButton round type="success">Pill</SnButton>
  </div>
</template>

<style scoped>
.sn-demo {
  display: flex;
  flex-direction: column;
  /* Full-width root so `block` spans the preview stage; flex-start keeps the
   * non-block pill at content width. See zh demo for the same note. */
  align-items: flex-start;
  width: 100%;
  gap: 8px;
}
</style>
