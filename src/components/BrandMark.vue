<script setup>
defineProps({ size: { type: [Number, String], default: 36 } })
</script>

<template>
  <svg class="brand-mark" :width="size" :height="size" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M24 3 42 13.5v21L24 45 6 34.5v-21L24 3Z" fill="var(--md-primary, #6750a4)"/>
    <path d="M24 7.2 38.4 15.6v16.8L24 40.8 9.6 32.4V15.6L24 7.2Z" fill="none" stroke="var(--md-primary-container, #eaddff)" stroke-width="1.6"/>
    <path d="M15 31V18.5l9 6.2 9-6.2V31" fill="none" stroke="var(--md-on-primary, #ffffff)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15 34.5h18" stroke="var(--md-primary-container, #eaddff)" stroke-width="2.2" stroke-linecap="round"/>
  </svg>
</template>

<style scoped>
.brand-mark { flex: none; display: block; }
</style>
