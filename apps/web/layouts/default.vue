<script setup lang="ts">
const route = useRoute();
const { supabase, session, ready, start: startAccount } = useAccount();
const { library, refresh, clear } = useLibrary();
const { theme, model, load: loadPrefs, setModel } = usePrefs();
const { drawerOpen, watchWidth } = useShell();
const { opening, resume } = useGameStart();
const offline = ref(false);

useHead({
  meta: [{ name: "theme-color", content: () => (theme.value === "light" ? "#f6f1e8" : "#13110f") }],
});

function readOnline(): void {
  offline.value = !navigator.onLine;
}

onMounted(() => {
  loadPrefs();
  watchWidth();
  readOnline();
  window.addEventListener("online", readOnline);
  window.addEventListener("offline", readOnline);
  void startAccount();
});

onBeforeUnmount(() => {
  window.removeEventListener("online", readOnline);
  window.removeEventListener("offline", readOnline);
});

watch(
  () => session.value?.user.id,
  async (userId, previous) => {
    if (!userId) {
      clear();
      return;
    }
    if (userId === previous) return;
    await refresh();
    await resume();
  },
);

watch(library, (next) => {
  if (!next) return;
  const current = next.models.find((choice) => choice.id === model.value);
  if (current?.available) return;
  const fallback = next.models.find((choice) => choice.available);
  if (fallback) setModel(fallback.id);
});

watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false;
  },
);
</script>

<template>
  <div class="shell">
    <a class="skip-link" href="#main">Skip to content</a>
    <button v-if="drawerOpen" class="scrim for-side" type="button" aria-label="Close menu" @click="drawerOpen = false" />
    <AppSidebar />
    <main id="main" class="main" tabindex="-1">
      <p v-if="offline" class="offline-note" role="status">
        You are offline. Your games are kept, and the story picks up when you are back.
      </p>
      <div v-if="ready && !supabase" class="gate">
        <h1>Book</h1>
        <p>Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SECRET_KEY on the server, then start again.</p>
      </div>
      <div v-else class="screen" :inert="opening ? true : undefined">
        <slot />
      </div>
      <div v-if="opening" class="opening" role="status" aria-live="polite">
        <GameCover :game-id="opening.id" :title="opening.title" />
        <h2>{{ opening.title }}</h2>
        <p><PageTurn /> The book is opening…</p>
      </div>
    </main>
    <AuthDialog />
  </div>
</template>
