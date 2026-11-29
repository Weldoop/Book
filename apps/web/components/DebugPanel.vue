<script setup lang="ts">
import type { DebugView } from "~/shared/play";

defineProps<{ debug: DebugView }>();
</script>

<template>
  <div class="debug">
    <p>${{ debug.spentUsd.toFixed(2) }} of ${{ debug.capUsd.toFixed(0) }} on this account</p>
    <p v-if="debug.turn === null">No turn yet.</p>
    <template v-else>
      <p>Turn {{ debug.turn }} · {{ debug.outcome }} · {{ debug.calls }} call{{ debug.calls === 1 ? "" : "s" }}</p>
      <p v-if="debug.outcome === 'rolled_back'">Rolled back. The save was left as it was.</p>
      <p>
        in {{ debug.inputTokens }} · out {{ debug.outputTokens }} · cached {{ debug.cachedInputTokens }} · ${{
          debug.costUsd.toFixed(4)
        }}
      </p>
      <table>
        <tbody>
          <tr v-for="part in debug.parts" :key="part.name">
            <td>{{ part.name }}{{ part.trimmed ? " (trimmed)" : "" }}</td>
            <td>{{ part.tokens }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="debug.repairs.length === 0">Clean.</p>
      <div v-for="(repair, index) in debug.repairs" :key="index" class="repair">
        <strong>{{ repair.kind }}</strong>
        <ul>
          <li v-for="(item, itemIndex) in repair.violations" :key="itemIndex">
            {{ item.severity }} {{ item.code }}: {{ item.message }}
          </li>
        </ul>
      </div>
    </template>
  </div>
</template>
