<script setup lang="ts">
import type { DebugView } from "~/shared/play";

const props = defineProps<{ open: boolean; debug: DebugView | null; tester: boolean; hasGame: boolean }>();
const emit = defineEmits<{ close: [] }>();
const debugOpen = ref(false);

watch(
  () => props.open,
  (open) => {
    if (!open) debugOpen.value = false;
  },
);
</script>

<template>
  <aside
    id="play-menu"
    class="menu-panel"
    :class="{ open }"
    aria-label="Game menu"
    :inert="open ? undefined : true"
    @keydown.esc="emit('close')"
  >
    <div class="panel-head">
      <h2>{{ debugOpen ? "Debug" : "Menu" }}</h2>
      <button
        class="icon-btn"
        type="button"
        :aria-label="debugOpen ? 'Back to menu' : 'Close game menu'"
        @click="debugOpen ? (debugOpen = false) : emit('close')"
      >
        <AppIcon :name="debugOpen ? 'back' : 'close'" />
      </button>
    </div>
    <template v-if="!debugOpen">
      <SettingsList />
      <button v-if="tester" class="set-row debug-row" type="button" @click="debugOpen = true">
        <AppIcon name="debug" />
        <span>Debug</span>
        <AppIcon name="chevron" />
      </button>
    </template>
    <template v-else-if="tester">
      <DebugPanel v-if="debug" :debug="debug" />
      <p v-else class="debug faint">{{ hasGame ? "No figures for this turn." : "Open a game to see the last turn." }}</p>
    </template>
  </aside>
</template>
