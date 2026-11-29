import type { Session, SupabaseClient } from "@supabase/supabase-js";

let started = false;

export function useAccount() {
  const supabase = (useNuxtApp().$supabase ?? null) as SupabaseClient | null;
  const session = useState<Session | null>("account-session", () => null);
  const ready = useState<boolean>("account-ready", () => false);
  const authOpen = useState<boolean>("account-auth-open", () => false);
  const email = computed(() => session.value?.user.email ?? null);

  async function start(): Promise<void> {
    if (started) return;
    started = true;
    if (!supabase) {
      ready.value = true;
      return;
    }
    const { data } = await supabase.auth.getSession();
    session.value = data.session;
    supabase.auth.onAuthStateChange((_event, next) => {
      session.value = next;
    });
    ready.value = true;
  }

  async function signOut(): Promise<void> {
    await supabase?.auth.signOut();
    session.value = null;
  }

  return { supabase, session, ready, authOpen, email, start, signOut };
}
