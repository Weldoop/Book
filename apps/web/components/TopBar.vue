<script setup lang="ts">
defineProps<{ title: string; back?: string; brand?: boolean }>();
const { drawerOpen } = useShell();
</script>

<template>
  <header class="top">
    <NuxtLink v-if="back" class="icon-btn" :to="back" aria-label="Back">
      <AppIcon name="back" />
    </NuxtLink>
    <button
      v-else
      class="icon-btn"
      type="button"
      aria-label="Open menu"
      aria-controls="sidebar"
      :aria-expanded="drawerOpen"
      @click="drawerOpen = true"
    >
      <AppIcon name="menu" />
    </button>
    <component :is="brand ? 'p' : 'h1'" class="top-title" :class="{ 'brand-title': brand }">{{ title }}</component>
    <div class="top-actions"><slot name="actions" /></div>
  </header>
</template>
