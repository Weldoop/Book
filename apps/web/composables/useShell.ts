import { PREF_KEYS } from "~/shared/reading";

/** Below this width the sidebar is a drawer over the page. */
const NARROW = "(max-width: 899px)";
let watching = false;

export function useShell() {
  const drawerOpen = useState<boolean>("shell-drawer", () => false);
  const railed = useState<boolean>("shell-railed", () => false);
  const narrow = useState<boolean>("shell-narrow", () => false);

  function watchWidth(): void {
    if (watching) return;
    watching = true;
    railed.value = document.documentElement.dataset.rail === "1";
    const query = window.matchMedia(NARROW);
    narrow.value = query.matches;
    query.addEventListener("change", (event) => {
      narrow.value = event.matches;
      if (!event.matches) drawerOpen.value = false;
    });
  }

  function setRailed(next: boolean): void {
    railed.value = next;
    if (next) document.documentElement.dataset.rail = "1";
    else delete document.documentElement.dataset.rail;
    try {
      localStorage.setItem(PREF_KEYS.rail, next ? "1" : "0");
    } catch {
      return;
    }
  }

  return { drawerOpen, railed, narrow, watchWidth, setRailed };
}
