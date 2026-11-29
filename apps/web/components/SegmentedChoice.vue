<script setup lang="ts">
defineProps<{ legend: string; options: readonly { value: string; label: string }[]; modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const name = useId();
</script>

<template>
  <fieldset class="segmented">
    <legend>{{ legend }}</legend>
    <div class="segments">
      <label v-for="option in options" :key="option.value" :class="{ on: option.value === modelValue }">
        <input
          class="sr-only"
          type="radio"
          :name="name"
          :value="option.value"
          :checked="option.value === modelValue"
          @change="emit('update:modelValue', option.value)"
        />
        <span>{{ option.label }}</span>
      </label>
    </div>
  </fieldset>
</template>
