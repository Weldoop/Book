<script setup lang="ts">
import { initialOf, nameOf } from "~/shared/reading";

const { session, ready, email, authOpen, signOut } = useAccount();
const { library, balance, capped, tester } = useLibrary();
const leaving = ref(false);

useHead({ title: "Profile · Book" });

const joined = computed(() => {
  const created = session.value?.user.created_at;
  if (!created) return "";
  const date = new Date(created);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
});

async function logOut(): Promise<void> {
  if (leaving.value) return;
  leaving.value = true;
  try {
    await signOut();
    await navigateTo("/");
  } finally {
    leaving.value = false;
  }
}
</script>

<template>
  <div class="page">
    <TopBar title="Profile" back="/" />
    <div v-if="ready && !session" class="gate">
      <h2>Sign in to see your profile</h2>
      <p>Your games and your play balance are kept with your account.</p>
      <button class="btn primary" type="button" @click="authOpen = true">Sign in</button>
    </div>
    <div v-else class="scroll">
      <div class="sheet">
        <section class="card who" aria-label="Account">
          <span class="avatar large" aria-hidden="true">{{ initialOf(email) }}</span>
          <div class="who-text">
            <h2>{{ nameOf(email) }} <span v-if="tester" class="badge">Tester</span></h2>
            <p class="faint">{{ email }}</p>
            <p v-if="joined" class="faint">Joined {{ joined }}</p>
          </div>
        </section>

        <section class="card" aria-labelledby="profile-balance">
          <h2 id="profile-balance" class="card-title">Play balance</h2>
          <template v-if="library && balance">
            <BalanceBar :balance="balance" :cap-usd="library.capUsd" />
            <p v-if="capped" class="fault" role="status">{{ capped }}</p>
            <p v-else-if="balance.low" class="notice" role="status">You are close to the end of your play balance.</p>
            <p class="faint">
              Every account has ${{ library.capUsd.toFixed(0) }} of play, shared across all of its games. Each turn of the
              story takes a little of it.
            </p>
          </template>
          <div v-else class="skeleton balance-skeleton" />
        </section>

        <div class="sheet-actions">
          <NuxtLink class="btn" to="/settings"><AppIcon name="settings" /> Settings</NuxtLink>
          <button class="btn" type="button" :disabled="leaving" @click="logOut"><AppIcon name="logout" /> Log out</button>
        </div>
      </div>
    </div>
  </div>
</template>
