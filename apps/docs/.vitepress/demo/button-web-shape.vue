<script setup lang="ts">
/**
 * Demo: SnButton (Web) — block & round.
 * Per AUI-DOCS-016: imports the real @snui/vue-web SnButton.
 */
import { SnButton } from '@snui/vue-web';
</script>

<template>
  <div class="sn-demo">
    <SnButton block type="primary">主要按钮</SnButton>
    <SnButton round type="success">成功按钮</SnButton>
  </div>
</template>

<style scoped>
.sn-demo {
  display: flex;
  flex-direction: column;
  /* The doc-page preview stage centers its demo root (flex item shrinks to
   * max-content), which would starve `block` of a parent to span. Full-width
   * root + flex-start keeps non-block buttons at content width while `block`
   * still fills. */
  align-items: flex-start;
  width: 100%;
  gap: 8px;
}
</style>
