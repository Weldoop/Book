<script setup lang="ts">
import { coverHue } from "~/shared/reading";

const props = defineProps<{ gameId: string; title: string }>();
const hue = computed(() => coverHue(props.gameId));
const initial = computed(() => (Array.from(props.title.trim())[0] ?? "").toUpperCase());
</script>

<template>
  <span class="cover" :style="{ '--cover-hue': String(hue) }" aria-hidden="true">
    <span class="cover-initial">{{ initial }}</span>
  </span>
</template>
