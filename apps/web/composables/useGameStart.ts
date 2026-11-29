import { faultMessage } from "~/shared/play";
import type { GameCard, PlayView } from "~/shared/play";

export function useGameStart() {
  const { session, authOpen } = useAccount();
  const { capped, refresh } = useLibrary();
  const { model } = usePrefs();
  const api = useApi();
  /** The book whose first page is being written. */
  const opening = useState<GameCard | null>("start-opening", () => null);
  /** The book a visitor chose before signing in. */
  const waiting = useState<GameCard | null>("start-waiting", () => null);
  /** The first page, handed to the play screen so it does not fetch it again. */
  const fresh = useState<PlayView | null>("start-fresh", () => null);
  const startFault = useState<string>("start-fault", () => "");

  async function start(game: GameCard): Promise<void> {
    startFault.value = "";
    if (!session.value) {
      waiting.value = game;
      authOpen.value = true;
      return;
    }
    if (opening.value) return;
    if (capped.value) {
      startFault.value = capped.value;
      return;
    }
    opening.value = game;
    try {
      const view = await api<PlayView>("/api/saves", { configId: game.id, model: model.value });
      fresh.value = view;
      void refresh();
      await navigateTo(`/play/${view.id}`);
    } catch (err) {
      startFault.value = faultMessage(err);
    } finally {
      opening.value = null;
    }
  }

  async function resume(): Promise<void> {
    const game = waiting.value;
    waiting.value = null;
    if (game) await start(game);
  }

  return { opening, waiting, fresh, startFault, start, resume };
}
