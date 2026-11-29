<script setup lang="ts">
import type { IconName } from "~/utils/icons";

defineProps<{ name: IconName }>();
</script>

<template>
  <svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path :d="ICONS[name]" />
  </svg>
</template>
