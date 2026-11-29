<script setup lang="ts">
import type { GameCard } from "~/shared/play";
import { agoLabel } from "~/shared/reading";

const { session } = useAccount();
const { library, capped } = useLibrary();
const { start, startFault, opening } = useGameStart();
const { data: games, status } = await useFetch<GameCard[]>("/api/games", { key: "games" });

const recent = computed(() => (library.value?.saves ?? []).slice(0, 12));
const loadingSaves = computed(() => Boolean(session.value) && !library.value);
const notice = computed(() => capped.value ?? startFault.value);
</script>

<template>
  <div class="page">
  <TopBar class="narrow-only" title="Book" brand />
  <div class="scroll home">
    <div class="home-inner">
    <header class="hero">
      <h1>Text-based games where you shape the story</h1>
      <p>A story that keeps the books. Pick one and say what you do.</p>
    </header>

    <p v-if="notice" class="home-note fault" role="alert">{{ notice }}</p>

    <section v-if="loadingSaves || recent.length > 0" class="shelf" aria-labelledby="shelf-recent">
      <h2 id="shelf-recent">Recently played</h2>
      <div class="shelf-row">
        <template v-if="loadingSaves">
          <div v-for="n in 2" :key="n" class="tile"><div class="skeleton tile-cover" /></div>
        </template>
        <NuxtLink v-for="save in recent" :key="save.id" class="tile" :to="`/play/${save.id}`">
          <span class="tile-cover">
            <GameCover :game-id="save.configId" :title="save.title" />
            <span class="tile-title">{{ save.title }}</span>
          </span>
          <span class="tile-hook">
            Turn {{ save.turn }}{{ save.ended ? " · ended" : "" }} · {{ agoLabel(save.updatedAt) }}
          </span>
        </NuxtLink>
      </div>
    </section>

    <section class="shelf" aria-labelledby="shelf-books">
      <h2 id="shelf-books">Start a new story</h2>
      <div v-if="status === 'pending'" class="shelf-row">
        <div v-for="n in 2" :key="n" class="tile"><div class="skeleton tile-cover" /></div>
      </div>
      <div v-else-if="games && games.length > 0" class="shelf-row">
        <button
          v-for="game in games"
          :key="game.id"
          class="tile"
          type="button"
          :disabled="opening !== null || capped !== null"
          @click="start(game)"
        >
          <span class="tile-cover">
            <GameCover :game-id="game.id" :title="game.title" />
            <span class="tile-title">{{ game.title }}</span>
          </span>
          <span class="tile-hook">{{ game.premise }}</span>
        </button>
      </div>
      <div v-else class="shelf-empty">
        <p>The shelf did not load.</p>
        <button class="btn" type="button" @click="refreshNuxtData('games')">Try again</button>
      </div>
    </section>
    </div>
  </div>
  </div>
</template>
