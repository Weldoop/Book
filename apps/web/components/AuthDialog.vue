<script setup lang="ts">
import { cleanAccount } from "~/shared/play";

const { supabase, session, authOpen } = useAccount();
const { waiting } = useGameStart();

const email = ref("");
const password = ref("");
const creating = ref(false);
const busy = ref(false);
const fault = ref("");
const notice = ref("");

function close(): void {
  authOpen.value = false;
  if (!session.value) waiting.value = null;
}

function swap(): void {
  creating.value = !creating.value;
  fault.value = "";
  notice.value = "";
}

async function submit(): Promise<void> {
  if (!supabase || busy.value) return;
  fault.value = "";
  notice.value = "";
  const parsed = cleanAccount(email.value, password.value);
  if (!parsed.ok) {
    fault.value = parsed.error;
    return;
  }
  busy.value = true;
  try {
    if (creating.value) {
      const { data, error } = await supabase.auth.signUp({
        email: parsed.email,
        password: parsed.password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        fault.value = error.message;
        return;
      }
      if (!data.session) {
        notice.value = "Check your email to confirm this account. Then sign in here.";
        creating.value = false;
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: parsed.email, password: parsed.password });
      if (error) fault.value = error.message;
    }
  } finally {
    busy.value = false;
  }
}

watch(session, (next) => {
  if (!next) return;
  authOpen.value = false;
  password.value = "";
  fault.value = "";
  notice.value = "";
});
</script>

<template>
  <AppDialog :open="authOpen" :label="creating ? 'Create an account' : 'Sign in'" @close="close">
    <h2>{{ creating ? "Create an account" : "Sign in to play" }}</h2>
    <p class="faint">
      <template v-if="waiting">{{ waiting.title }} opens as soon as you are in. </template>
      Each account has its own saves and five dollars of play.
    </p>
    <form novalidate @submit.prevent="submit">
      <div class="field">
        <label for="auth-email">Email</label>
        <input id="auth-email" v-model="email" name="email" type="email" autocomplete="email" inputmode="email" autofocus required />
      </div>
      <div class="field">
        <label for="auth-password">Password</label>
        <input
          id="auth-password"
          v-model="password"
          name="password"
          type="password"
          :autocomplete="creating ? 'new-password' : 'current-password'"
          required
        />
      </div>
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <p v-if="fault" class="fault" role="alert">{{ fault }}</p>
      <button class="btn primary wide" type="submit" :disabled="busy">
        {{ creating ? "Create account" : "Sign in" }}
      </button>
    </form>
    <button class="link-btn" type="button" @click="swap">
      {{ creating ? "Already have an account? Sign in" : "New here? Create an account" }}
    </button>
  </AppDialog>
</template>
