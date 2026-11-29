<script setup lang="ts">
import { faultMessage } from "~/shared/play";
import type { SaveSummary } from "~/shared/play";
import { initialOf, nameOf } from "~/shared/reading";

const route = useRoute();
const { session, ready, email, authOpen } = useAccount();
const { library, libraryFault, balance, remove } = useLibrary();
const { drawerOpen, railed, narrow, setRailed } = useShell();

const doomed = ref<SaveSummary | null>(null);
const removing = ref(false);
const removeFault = ref("");
const asideEl = ref<HTMLElement | null>(null);
let touchStartX: number | null = null;

const hidden = computed(() => narrow.value && !drawerOpen.value);

function askRemove(save: SaveSummary): void {
  removeFault.value = "";
  doomed.value = save;
}

async function confirmRemove(): Promise<void> {
  const save = doomed.value;
  if (!save || removing.value) return;
  removing.value = true;
  removeFault.value = "";
  try {
    await remove(save.id);
    doomed.value = null;
    if (route.params.id === save.id) await navigateTo("/");
  } catch (err) {
    removeFault.value = faultMessage(err);
  } finally {
    removing.value = false;
  }
}

watch(drawerOpen, async (open) => {
  if (!open) return;
  await nextTick();
  asideEl.value?.querySelector<HTMLElement>("a, button")?.focus();
});

function onTouchStart(event: TouchEvent): void {
  touchStartX = event.touches[0]?.clientX ?? null;
}

function onTouchEnd(event: TouchEvent): void {
  if (touchStartX === null) return;
  const moved = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
  touchStartX = null;
  if (moved < -56) drawerOpen.value = false;
}
</script>

<template>
  <aside
    id="sidebar"
    ref="asideEl"
    class="side"
    :class="{ open: drawerOpen }"
    aria-label="Games and account"
    :inert="hidden ? true : undefined"
    @keydown.esc="drawerOpen = false"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <div class="side-top">
      <NuxtLink class="brand" to="/" @click="drawerOpen = false">Book</NuxtLink>
      <button
        class="icon-btn wide-only"
        type="button"
        :aria-label="railed ? 'Expand sidebar' : 'Collapse sidebar'"
        :aria-expanded="!railed"
        aria-controls="sidebar"
        @click="setRailed(!railed)"
      >
        <AppIcon name="panel" />
      </button>
      <button class="icon-btn narrow-only" type="button" aria-label="Close menu" @click="drawerOpen = false">
        <AppIcon name="close" />
      </button>
    </div>

    <NuxtLink class="new-game" to="/" :aria-label="railed ? 'New game' : undefined" @click="drawerOpen = false">
      <AppIcon name="plus" />
      <span class="side-label">New Game</span>
    </NuxtLink>

    <div class="side-scroll">
      <h2 class="side-heading side-label">Your Games</h2>
      <button class="side-row rail-only" type="button" aria-label="Show your games" @click="setRailed(false)">
        <AppIcon name="book" />
      </button>
      <template v-if="session">
        <ul v-if="library" class="side-games" aria-label="Your games">
          <li v-for="save in library.saves" :key="save.id" class="side-game">
            <NuxtLink
              class="side-row"
              :to="`/play/${save.id}`"
              :aria-current="route.params.id === save.id ? 'page' : undefined"
            >
              <AppIcon name="book" />
              <span class="side-text">
                <span>{{ save.title }}</span>
                <small>Turn {{ save.turn }}{{ save.ended ? " · ended" : "" }}</small>
              </span>
            </NuxtLink>
            <button class="icon-btn side-remove" type="button" :aria-label="`Remove ${save.title}`" @click="askRemove(save)">
              <AppIcon name="trash" />
            </button>
          </li>
        </ul>
        <template v-else-if="!libraryFault">
          <div v-for="n in 3" :key="n" class="skeleton side-skeleton" />
        </template>
        <p v-if="library && library.saves.length === 0" class="side-empty">No games yet. Pick a book to begin.</p>
        <p v-if="libraryFault" class="side-empty fault">{{ libraryFault }}</p>
      </template>
      <p v-else-if="ready" class="side-empty">Sign in and your games are kept here.</p>
    </div>

    <div class="side-foot">
      <NuxtLink class="side-row" to="/settings" :aria-label="railed ? 'Settings' : undefined">
        <AppIcon name="settings" />
        <span class="side-label">Settings</span>
      </NuxtLink>
      <NuxtLink
        v-if="session"
        class="side-row profile-row"
        to="/profile"
        :aria-label="railed ? 'Your profile' : undefined"
        :aria-current="route.path === '/profile' ? 'page' : undefined"
      >
        <span class="avatar" aria-hidden="true">{{ initialOf(email) }}</span>
        <span class="side-text side-label">
          <span>{{ nameOf(email) }}</span>
          <small v-if="balance">${{ balance.leftUsd.toFixed(2) }} of play left</small>
        </span>
      </NuxtLink>
      <button v-else-if="ready" class="side-row" type="button" :aria-label="railed ? 'Sign in' : undefined" @click="authOpen = true">
        <AppIcon name="user" />
        <span class="side-label">Sign in</span>
      </button>
    </div>
  </aside>

  <AppDialog :open="doomed !== null" label="Remove a game" @close="doomed = null">
    <h2>Remove this game?</h2>
    <p class="faint">
      "{{ doomed?.title }}" at turn {{ doomed?.turn }} is gone for good. What it cost stays on your account.
    </p>
    <p v-if="removeFault" class="fault" role="alert">{{ removeFault }}</p>
    <div class="dialog-actions">
      <button class="btn" type="button" autofocus @click="doomed = null">Keep it</button>
      <button class="btn danger" type="button" :disabled="removing" @click="confirmRemove">
        {{ removing ? "Removing…" : "Remove" }}
      </button>
    </div>
  </AppDialog>
</template>
