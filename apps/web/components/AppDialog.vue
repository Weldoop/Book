<script setup lang="ts">
const props = defineProps<{ open: boolean; label: string }>();
const emit = defineEmits<{ close: [] }>();
const el = ref<HTMLDialogElement | null>(null);

/** A modal dialog element traps focus, closes on Escape, and hands focus back when it shuts. */
function sync(): void {
  const dialog = el.value;
  if (!dialog) return;
  if (props.open && !dialog.open) dialog.showModal();
  else if (!props.open && dialog.open) dialog.close();
}

function onClick(event: MouseEvent): void {
  if (event.target === el.value) emit("close");
}

watch(() => props.open, sync, { flush: "post" });
onMounted(sync);
</script>

<template>
  <dialog ref="el" class="dialog" :aria-label="label" @close="emit('close')" @click="onClick">
    <div class="dialog-body">
      <button class="icon-btn dialog-close" type="button" aria-label="Close" @click="emit('close')">
        <AppIcon name="close" />
      </button>
      <slot />
    </div>
  </dialog>
</template>
