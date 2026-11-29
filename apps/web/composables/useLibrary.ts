import { balanceOf, capMessage, faultMessage } from "~/shared/play";
import type { LibraryView } from "~/shared/play";

export function useLibrary() {
  const api = useApi();
  const library = useState<LibraryView | null>("library", () => null);
  const libraryFault = useState<string>("library-fault", () => "");

  const balance = computed(() => (library.value ? balanceOf(library.value.spentUsd, library.value.capUsd) : null));
  const capped = computed(() => (library.value ? capMessage(library.value.spentUsd, library.value.capUsd) : null));
  const tester = computed(() => library.value?.tester === true);

  async function refresh(): Promise<void> {
    try {
      library.value = await api<LibraryView>("/api/library");
      libraryFault.value = "";
    } catch (err) {
      libraryFault.value = faultMessage(err);
    }
  }

  async function remove(id: string): Promise<void> {
    await api(`/api/saves/${encodeURIComponent(id)}`, undefined, "DELETE");
    if (library.value) {
      library.value = { ...library.value, saves: library.value.saves.filter((save) => save.id !== id) };
    }
    await refresh();
  }

  function clear(): void {
    library.value = null;
    libraryFault.value = "";
  }

  return { library, libraryFault, balance, capped, tester, refresh, remove, clear };
}
