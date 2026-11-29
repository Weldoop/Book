import { listGames } from "../lib/games.ts";
import type { GameCard } from "../../shared/play.ts";

/** The catalog is open to visitors who have not signed in. */
export default defineEventHandler((): GameCard[] => listGames());
