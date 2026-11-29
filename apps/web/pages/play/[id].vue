<script setup lang="ts">
import type { HistoryPage, PlayView, TranscriptItem } from "~/shared/play";
import { faultMessage, richText } from "~/shared/play";
import { countWords, revealStep, takeWords } from "~/shared/reading";
import type { StoryPart } from "~/shared/reading";

definePageMeta({ key: (route) => route.fullPath });

interface LogLine {
  key: string;
  kind: TranscriptItem["kind"];
  text: string;
  parts: StoryPart[];
  words: number;
}

const route = useRoute();
const saveId = computed(() => String(route.params.id ?? ""));
const api = useApi();
const { session, ready, authOpen } = useAccount();
const { balance, capped, tester, refresh } = useLibrary();
const { model } = usePrefs();
const { fresh } = useGameStart();
const lowDismissed = useState<boolean>("play-low-dismissed", () => false);

const view = ref<PlayView | null>(null);
const loading = ref(false);
const loadFault = ref("");
const draft = ref("");
const editing = ref(false);
const busy = ref(false);
const fault = ref("");
const menuOpen = ref(false);
const actionsOpen = ref(false);
const logEl = ref<HTMLElement | null>(null);
const composerEl = ref<HTMLTextAreaElement | null>(null);
const transcript = ref<LogLine[]>([]);
const pendingKey = ref<string | null>(null);
const earlier = ref<string | null>(null);
const loadingEarlier = ref(false);
const pinning = ref(false);
const following = ref(true);
const awayFromEnd = ref(false);
const coarsePointer = ref(false);
const announced = ref("");
const revealKeys = ref<string[]>([]);
const revealed = ref(0);
let revealTimer: number | null = null;
let logSize: ResizeObserver | null = null;
let lastScrollTop = 0;
let lineKey = 0;
let viewGen = 0;

const REVEAL_TICK_MS = 28;

const lastPlayerIndex = computed(() => {
  const lines = transcript.value;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (lines[i]?.kind === "player") return i;
  }
  return -1;
});
const canAct = computed(() => Boolean(view.value?.lastInput) && !busy.value && !editing.value);
const showLow = computed(() => Boolean(balance.value?.low) && !lowDismissed.value);
const composerOff = computed(
  () => !view.value || busy.value || capped.value !== null || (view.value.ended && !editing.value),
);

/** Where each line being revealed starts, counted in words from the start of the reply. */
const revealStarts = computed(() => {
  const starts = new Map<string, number>();
  let offset = 0;
  for (const key of revealKeys.value) {
    starts.set(key, offset);
    offset += transcript.value.find((line) => line.key === key)?.words ?? 0;
  }
  return starts;
});

useHead({ title: () => view.value?.title ?? "Book" });

function stamp(lines: TranscriptItem[]): LogLine[] {
  return lines.map((line) => {
    lineKey += 1;
    const parts = richText(line.text);
    return { key: `line-${lineKey}`, kind: line.kind, text: line.text, parts, words: countWords(line.text) };
  });
}

function shownParts(line: LogLine): StoryPart[] {
  const start = revealStarts.value.get(line.key);
  return start === undefined ? line.parts : takeWords(line.parts, revealed.value - start);
}

function notYetShown(line: LogLine): boolean {
  const start = revealStarts.value.get(line.key);
  return start !== undefined && revealed.value <= start;
}

function stopReveal(): void {
  if (revealTimer !== null) window.clearInterval(revealTimer);
  revealTimer = null;
  revealKeys.value = [];
  revealed.value = 0;
}

/** The reply is already validated and saved. This only paces how it appears. */
function startReveal(lines: LogLine[]): void {
  stopReveal();
  const total = lines.reduce((sum, line) => sum + line.words, 0);
  if (total === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const step = revealStep(total);
  revealKeys.value = lines.map((line) => line.key);
  revealTimer = window.setInterval(() => {
    revealed.value += step;
    const done = revealed.value >= total || document.hidden;
    if (done) stopReveal();
    void nextTick(() => {
      if (following.value) stickToEnd();
      else readGap();
    });
  }, REVEAL_TICK_MS);
}

function applyView(next: PlayView, reveal: boolean): void {
  viewGen += 1;
  view.value = next;
  const lines = stamp(next.lines);
  transcript.value = lines;
  earlier.value = next.before;
  actionsOpen.value = false;
  let lastPlayer = -1;
  lines.forEach((line, index) => {
    if (line.kind === "player") lastPlayer = index;
  });
  const reply = lines.slice(lastPlayer + 1);
  if (reveal) {
    announced.value = reply.map((line) => line.text.replaceAll("**", "")).join("\n");
    startReveal(reply);
  } else {
    stopReveal();
  }
  following.value = true;
  void pinToEnd();
}

function readGap(): void {
  const el = logEl.value;
  if (!el) return;
  awayFromEnd.value = el.scrollHeight - el.scrollTop - el.clientHeight > 96;
}

function stickToEnd(): void {
  const el = logEl.value;
  if (!el) return;
  el.scrollTop = el.scrollHeight;
  lastScrollTop = el.scrollTop;
  awayFromEnd.value = false;
}

async function pinToEnd(): Promise<void> {
  pinning.value = true;
  await nextTick();
  stickToEnd();
  pinning.value = false;
}

function jumpToLatest(): void {
  const el = logEl.value;
  if (!el) return;
  following.value = true;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && revealTimer === null;
  el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  awayFromEnd.value = false;
}

async function loadEarlier(): Promise<void> {
  const cursor = earlier.value;
  const el = logEl.value;
  if (!view.value || !cursor || loadingEarlier.value || !el) return;
  const beforeHeight = el.scrollHeight;
  const beforeTop = el.scrollTop;
  const gen = viewGen;
  loadingEarlier.value = true;
  fault.value = "";
  try {
    const page = await api<HistoryPage>(`/api/saves/${view.value.id}/history?before=${encodeURIComponent(cursor)}`);
    if (gen !== viewGen) return;
    transcript.value = [...stamp(page.lines), ...transcript.value];
    earlier.value = page.before;
    pinning.value = true;
    await nextTick();
    if (gen !== viewGen) return;
    el.scrollTop = el.scrollHeight - beforeHeight + beforeTop;
    lastScrollTop = el.scrollTop;
  } catch (err) {
    fault.value = faultMessage(err);
  } finally {
    pinning.value = false;
    loadingEarlier.value = false;
  }
}

function onLogScroll(): void {
  const el = logEl.value;
  if (!el) return;
  const top = el.scrollTop;
  const movedUp = top + 1 < lastScrollTop;
  lastScrollTop = top;
  const gap = el.scrollHeight - top - el.clientHeight;
  awayFromEnd.value = gap > 96;
  if (movedUp) following.value = false;
  else if (gap < 24) following.value = true;
  if (pinning.value || loadingEarlier.value || busy.value) return;
  if (!movedUp || top > 64 || !earlier.value) return;
  void loadEarlier();
}

async function open(): Promise<void> {
  const handed = fresh.value;
  if (handed && handed.id === saveId.value) {
    fresh.value = null;
    applyView(handed, true);
    return;
  }
  loading.value = true;
  loadFault.value = "";
  try {
    applyView(await api<PlayView>(`/api/saves/${encodeURIComponent(saveId.value)}`), false);
  } catch (err) {
    loadFault.value = faultMessage(err);
  } finally {
    loading.value = false;
  }
}

function reset(): void {
  viewGen += 1;
  stopReveal();
  view.value = null;
  transcript.value = [];
  earlier.value = null;
  editing.value = false;
  draft.value = "";
  fault.value = "";
  menuOpen.value = false;
}

/** Plays `input` as a new turn, or again in place of the last line when `redo` is set. */
async function play(input: string, redo: boolean, fromComposer: boolean): Promise<void> {
  const current = view.value;
  if (!current || busy.value || capped.value) return;
  if (current.ended && !redo) return;
  const path = redo ? `/api/saves/${current.id}/redo` : `/api/saves/${current.id}/turn`;
  fault.value = "";
  busy.value = true;
  actionsOpen.value = false;
  stopReveal();
  const undo = holdOutgoing(input, redo);
  if (fromComposer) {
    draft.value = "";
    editing.value = false;
  }
  following.value = true;
  await nextTick();
  fitComposer();
  await pinToEnd();
  try {
    applyView(await api<PlayView>(path, { input, model: model.value }), true);
    pendingKey.value = null;
    void refresh();
  } catch (err) {
    undo();
    if (fromComposer) {
      draft.value = input;
      editing.value = redo;
      await nextTick();
      fitComposer();
    }
    fault.value = faultMessage(err);
  } finally {
    busy.value = false;
  }
  // A touch keyboard would cover the reply, so only a pointer device gets the cursor back.
  await nextTick();
  if (!coarsePointer.value && !menuOpen.value) composerEl.value?.focus();
}

async function send(): Promise<void> {
  await play(draft.value, editing.value, true);
}

async function retry(): Promise<void> {
  const last = view.value?.lastInput;
  if (!last || !canAct.value) return;
  await play(last, true, false);
}

/** Show the line on the right while the page turns, and put it back if the turn fails. */
function holdOutgoing(input: string, redo: boolean): () => void {
  if (redo) {
    const index = lastPlayerIndex.value;
    const previous = index >= 0 ? transcript.value[index] : undefined;
    if (!previous) return () => {};
    const kept = transcript.value.slice();
    pendingKey.value = previous.key;
    transcript.value = [
      ...kept.slice(0, index),
      { ...previous, text: input, parts: richText(input), words: countWords(input) },
    ];
    return () => {
      pendingKey.value = null;
      transcript.value = kept;
    };
  }
  if (!input.trim()) return () => {};
  lineKey += 1;
  const key = `line-${lineKey}`;
  pendingKey.value = key;
  transcript.value = [
    ...transcript.value,
    { key, kind: "player", text: input, parts: richText(input), words: countWords(input) },
  ];
  return () => {
    pendingKey.value = null;
    transcript.value = transcript.value.filter((line) => line.key !== key);
  };
}

function fitComposer(): void {
  const el = composerEl.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
}

async function startEdit(): Promise<void> {
  if (!view.value?.lastInput || busy.value || capped.value) return;
  editing.value = true;
  actionsOpen.value = false;
  draft.value = view.value.lastInput;
  menuOpen.value = false;
  await nextTick();
  fitComposer();
  const el = composerEl.value;
  if (!el) return;
  el.focus();
  const end = el.value.length;
  el.setSelectionRange(end, end);
}

function stopEdit(): void {
  editing.value = false;
  draft.value = "";
  void nextTick(fitComposer);
}

function useSuggestion(text: string): void {
  if (editing.value) return;
  draft.value = text;
  composerEl.value?.focus();
}

/** Enter sends with a keyboard. On a touch screen it starts a new line, and the button sends. */
function onEnter(event: KeyboardEvent): void {
  if (event.isComposing || coarsePointer.value) return;
  event.preventDefault();
  void send();
}

function toggleActions(index: number): void {
  if (index !== lastPlayerIndex.value || !canAct.value) return;
  actionsOpen.value = !actionsOpen.value;
}

watch(draft, async () => {
  await nextTick();
  fitComposer();
});

watch(
  [ready, () => session.value?.user.id],
  ([isReady, userId]) => {
    if (!isReady) return;
    if (!userId) {
      reset();
      return;
    }
    void open();
  },
  { immediate: true },
);

/** The feed gets shorter when the keyboard opens or the dock grows. Keep the latest line in view. */
watch(logEl, (el) => {
  logSize?.disconnect();
  if (!el) return;
  logSize = new ResizeObserver(() => {
    if (following.value) stickToEnd();
    else readGap();
  });
  logSize.observe(el);
});

onMounted(() => {
  coarsePointer.value = window.matchMedia("(pointer: coarse)").matches;
});

onBeforeUnmount(() => {
  stopReveal();
  logSize?.disconnect();
});
</script>

<template>
  <div class="page">
  <TopBar :title="view?.title ?? 'Book'" back="/">
    <template #actions>
      <button
        class="icon-btn"
        type="button"
        aria-label="Game menu"
        aria-controls="play-menu"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <AppIcon name="more" />
      </button>
    </template>
  </TopBar>

  <div class="play">
    <section class="story-pane" aria-label="Story">
      <div v-if="ready && !session" class="gate">
        <h2>Sign in to open this game</h2>
        <p>Your games are kept with your account.</p>
        <button class="btn primary" type="button" @click="authOpen = true">Sign in</button>
      </div>
      <div v-else-if="loadFault" class="gate">
        <h2>This game did not open</h2>
        <p class="fault" role="alert">{{ loadFault }}</p>
        <NuxtLink class="btn" to="/">Back to the shelf</NuxtLink>
      </div>
      <template v-else>
        <div ref="logEl" class="log" tabindex="0" aria-label="Story so far" @scroll.passive="onLogScroll">
          <div class="column">
            <p v-if="!view" class="turning" role="status"><PageTurn /> Opening…</p>
            <button v-else-if="earlier" class="earlier" type="button" :disabled="loadingEarlier" @click="loadEarlier">
              {{ loadingEarlier ? "Turning back…" : "Earlier" }}
            </button>
            <template v-for="(line, index) in transcript" :key="line.key">
              <p
                v-show="!notYetShown(line)"
                :class="[
                  line.kind,
                  {
                    'being-edited': editing && index === lastPlayerIndex,
                    'just-sent': line.key === pendingKey,
                    tappable: canAct && index === lastPlayerIndex,
                  },
                ]"
                :role="canAct && index === lastPlayerIndex ? 'button' : undefined"
                :tabindex="canAct && index === lastPlayerIndex ? 0 : undefined"
                :aria-expanded="canAct && index === lastPlayerIndex ? actionsOpen : undefined"
                @click="toggleActions(index)"
                @keydown.enter.prevent="toggleActions(index)"
                @keydown.space.prevent="toggleActions(index)"
              >
                <template v-for="(part, partIndex) in shownParts(line)" :key="partIndex">
                  <strong v-if="part.bold">{{ part.text }}</strong>
                  <template v-else>{{ part.text }}</template>
                </template>
              </p>
              <div v-if="actionsOpen && canAct && index === lastPlayerIndex" class="line-actions">
                <button class="btn small" type="button" :disabled="capped !== null" @click="startEdit">
                  <AppIcon name="edit" /> Edit
                </button>
                <button class="btn small" type="button" :disabled="capped !== null" @click="retry">
                  <AppIcon name="retry" /> Try again
                </button>
              </div>
            </template>
            <p v-if="busy" class="turning" role="status"><PageTurn /> The page is turning…</p>
          </div>
        </div>
        <div class="sr-only" aria-live="polite">{{ announced }}</div>
        <div class="dock-wrap">
          <button v-if="awayFromEnd && view" class="jump" type="button" @click="jumpToLatest">
            <AppIcon name="down" /> Jump to latest
          </button>
          <form class="dock" :aria-busy="busy" @submit.prevent="send">
            <div class="column">
              <p v-if="showLow && balance" class="low-note" role="status">
                <span>${{ balance.leftUsd.toFixed(2) }} of play left on this account.</span>
                <button class="icon-btn" type="button" aria-label="Dismiss" @click="lowDismissed = true">
                  <AppIcon name="close" />
                </button>
              </p>
              <template v-if="!busy">
                <div v-if="view && !editing && view.suggestions.length" class="offers">
                  <button v-for="offer in view.suggestions" :key="offer" type="button" @click="useSuggestion(offer)">
                    {{ offer }}
                  </button>
                </div>
                <div v-if="editing" class="edit-row">
                  <span>Editing your last line. Sending plays that turn again.</span>
                  <button class="link-btn" type="button" @click="stopEdit">Cancel</button>
                </div>
              </template>
              <p v-if="capped" class="fault" role="alert">{{ capped }}</p>
              <p v-else-if="fault" class="fault" role="alert">{{ fault }}</p>
              <div class="composer" :class="{ off: composerOff }">
                <textarea
                  ref="composerEl"
                  v-model="draft"
                  name="line"
                  rows="1"
                  :disabled="composerOff"
                  :placeholder="editing ? 'Edit your last line' : view?.ended ? 'This story has ended' : 'What do you do?'"
                  autocomplete="off"
                  :enterkeyhint="coarsePointer ? 'enter' : 'send'"
                  aria-label="What do you do?"
                  @keydown.enter.exact="onEnter"
                  @input="fault = ''"
                />
                <button class="send" type="submit" aria-label="Send" :disabled="composerOff">
                  <AppIcon name="send" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </template>
    </section>

    <button v-if="menuOpen" class="scrim for-menu" type="button" aria-label="Close game menu" @click="menuOpen = false" />
    <PlayMenu :open="menuOpen" :debug="view?.debug ?? null" :tester="tester" :has-game="view !== null" @close="menuOpen = false" />
  </div>
  </div>
</template>
