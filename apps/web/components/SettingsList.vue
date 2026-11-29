<script setup lang="ts">
import { TEXT_SIZES, readFont, readTheme } from "~/shared/reading";

const { theme, textSize, font, model, setTheme, setTextSize, setFont, setModel } = usePrefs();
const { library } = useLibrary();
const modelOpen = ref(false);
const listId = useId();

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
] as const;
const FONTS = [
  { value: "serif", label: "Serif" },
  { value: "sans", label: "Sans" },
] as const;

const currentModel = computed(() => library.value?.models.find((choice) => choice.id === model.value) ?? null);
</script>

<template>
  <div class="settings">
    <section v-if="library" class="disclosure" :class="{ open: modelOpen }">
      <button
        class="set-row"
        type="button"
        :aria-expanded="modelOpen"
        :aria-controls="listId"
        @click="modelOpen = !modelOpen"
      >
        <span>Story model</span>
        <small>{{ currentModel?.label ?? "Choose" }}</small>
        <AppIcon name="chevron" />
      </button>
      <div v-show="modelOpen" :id="listId" class="disclosure-body">
        <div class="choices" role="radiogroup" aria-label="Story model">
          <button
            v-for="choice in library.models"
            :key="choice.id"
            class="set-row"
            type="button"
            role="radio"
            :aria-checked="model === choice.id"
            :disabled="!choice.available"
            @click="setModel(choice.id)"
          >
            <span>{{ choice.label }}</span>
            <small v-if="!choice.available">No key</small>
            <AppIcon v-else-if="model === choice.id" name="check" />
          </button>
        </div>
        <p class="set-note">Grok can write explicit romance. Claude fades those scenes out.</p>
      </div>
    </section>

    <SegmentedChoice
      legend="Theme"
      :options="THEMES"
      :model-value="theme"
      @update:model-value="setTheme(readTheme($event))"
    />
    <SegmentedChoice legend="Text size" :options="TEXT_SIZES" :model-value="textSize" @update:model-value="setTextSize" />
    <SegmentedChoice
      legend="Story font"
      :options="FONTS"
      :model-value="font"
      @update:model-value="setFont(readFont($event))"
    />
  </div>
</template>
