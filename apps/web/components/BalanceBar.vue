<script setup lang="ts">
import type { Balance } from "~/shared/play";

const props = defineProps<{ balance: Balance; capUsd: number }>();
const leftPercent = computed(() => Math.round((1 - props.balance.usedFraction) * 100));
</script>

<template>
  <div class="balance" :class="{ low: balance.low, out: balance.out }">
    <div
      class="balance-track"
      role="progressbar"
      aria-label="Play left"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="leftPercent"
      :aria-valuetext="`$${balance.leftUsd.toFixed(2)} left of $${capUsd.toFixed(0)}`"
    >
      <div class="balance-fill" :style="{ width: `${leftPercent}%` }" />
    </div>
    <p class="balance-text">
      <strong>${{ balance.leftUsd.toFixed(2) }}</strong> left of ${{ capUsd.toFixed(0) }}
    </p>
  </div>
</template>
