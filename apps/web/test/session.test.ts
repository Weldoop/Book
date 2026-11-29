import { describe, expect, it } from "vitest";
import { MockProvider } from "@book/llm";
import type { LLMProvider, LLMRequest } from "@book/schema";
import { MemoryPlayDb } from "../server/lib/memory-db.ts";
import { library, openGame, readHistory, readSave, redoTurn, removeSave, takeTurn } from "../server/lib/session.ts";
import { balanceOf, capMessage, cleanAccount, debugFromRecord, faultMessage, isTester, modelChoices, PAGE_MESSAGES, PERSON_CAP_USD, richText, storyModelById, tailWindow, TESTER_EMAILS_ENV, withoutDebug } from "../shared/play.ts";

function scripted(): MockProvider {
  return new MockProvider({
    script: (req: LLMRequest) => {
      if (req.purpose !== "turn" && req.purpose !== "opening") return undefined;
      const raw = req.messages.at(-1)?.content ?? "";
      const marker = raw.includes("goodbye") ? "goodbye" : raw.includes("hello") ? "hello" : "open";
      return JSON.stringify({
        narration: `Marker ${marker}.`,
        delta: [{ op: "clock.advance", minutes: 5 }],
        beat: "A quiet minute.",
      });
    },
  });
}

describe("cap", () => {
  it("stops at five dollars and leaves the wording for the player", () => {
    expect(capMessage(4.99)).toBeNull();
    expect(capMessage(PERSON_CAP_USD)).toMatch(/\$5/);
    expect(capMessage(PERSON_CAP_USD)).toMatch(/intact/);
  });

  it("refuses a new book once the account has spent the cap", async () => {
    const db = new MemoryPlayDb();
    await db.charge("ada", null, 5);
    const result = await openGame(db, "ada", "uk-life", scripted());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(402);
    expect(await db.list("ada")).toEqual([]);
  });
});

describe("debug view", () => {
  it("keeps context size and violations, and drops draft text", () => {
    const view = debugFromRecord(1.25, {
      turn: 4,
      outcome: "repaired",
      usage: [
        { input_tokens: 5000, output_tokens: 200, cached_input_tokens: 2000, cost_usd: 0.01 },
        { input_tokens: 800, output_tokens: 40, cached_input_tokens: 0, cost_usd: 0.002 },
      ],
      context_parts: [{ name: "notes", tokens: 12, trimmed: false }],
      attempts: [
        {
          kind: "draft",
          violations: [{ severity: "fixable", code: "clock", message: "The clock jumped." }],
          draft: { notes: ["GM SECRET about the inspection"] },
          raw: "GM SECRET raw",
        },
      ],
    });
    const dumped = JSON.stringify(view);
    expect(dumped).not.toContain("GM SECRET");
    expect(view.parts).toEqual([{ name: "notes", tokens: 12, trimmed: false }]);
    expect(view.calls).toBe(2);
    expect(view.inputTokens).toBe(5800);
    expect(view.repairs[0]?.violations[0]?.code).toBe("clock");
    expect(view.spentUsd).toBe(1.25);
  });
});

describe("a played save", () => {
  it("opens a book, replaces the last line without refunding it, and hides notes", async () => {
    const db = new MemoryPlayDb();
    const opened = await openGame(db, "ada", "uk-life", scripted());
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    expect(opened.view.title).toMatch(/Uplands/);
    expect(opened.view.lines.some((line) => line.kind === "player")).toBe(false);
    expect(JSON.stringify(opened.view)).not.toContain("GM SECRET");

    const first = await takeTurn(db, "ada", opened.view.id, "hello there", scripted());
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.view.lines.some((line) => line.kind === "player" && line.text === "hello there")).toBe(true);
    expect(first.view.lines.some((line) => line.text.includes("Marker hello"))).toBe(true);

    const replaced = await redoTurn(db, "ada", opened.view.id, "goodbye then", scripted());
    expect(replaced.ok).toBe(true);
    if (!replaced.ok) return;
    const players = replaced.view.lines.filter((line) => line.kind === "player").map((line) => line.text);
    expect(players).toEqual(["goodbye then"]);
    expect(replaced.view.lines.some((line) => line.text.includes("Marker goodbye"))).toBe(true);
    expect(replaced.view.lines.some((line) => line.text.includes("Marker hello"))).toBe(false);
    expect(replaced.view.spentUsd).toBeGreaterThan(first.view.spentUsd);

    const again = await redoTurn(db, "ada", opened.view.id, "hello there", new MockProvider());
    expect(again.ok).toBe(true);

    const fresh = new MemoryPlayDb();
    const onlyOpen = await openGame(fresh, "ada", "uk-life", scripted());
    if (!onlyOpen.ok) throw new Error(onlyOpen.error);
    const noLine = await redoTurn(fresh, "ada", onlyOpen.view.id, "hello", scripted());
    expect(noLine.ok).toBe(false);
    if (!noLine.ok) expect(noLine.error).toMatch(/no line to edit/);

    const books = await library(fresh, "ada", {});
    expect(books.games.map((game) => game.id)).toEqual(["uk-life", "pirate"]);
    expect(books.models.map((model) => model.label)).toEqual(["Claude Sonnet", "Claude Haiku", "Grok"]);
    expect(books.models.every((model) => model.available === false)).toBe(true);
  });

  it("keeps the last line when a redo fails", async () => {
    const db = new MemoryPlayDb();
    const opened = await openGame(db, "ada", "uk-life", scripted());
    if (!opened.ok) throw new Error(opened.error);
    const first = await takeTurn(db, "ada", opened.view.id, "hello there", scripted());
    if (!first.ok) throw new Error(first.error);
    const spent = first.view.spentUsd;
    const down: LLMProvider = {
      name: "down",
      complete() {
        return Promise.reject(new Error("provider down"));
      },
    };
    const failed = await redoTurn(db, "ada", opened.view.id, "goodbye then", down);
    expect(failed.ok).toBe(false);
    if (!failed.ok) expect(failed.status).toBe(500);
    const still = await readSave(db, "ada", opened.view.id);
    expect(still.ok).toBe(true);
    if (!still.ok) return;
    const players = still.view.lines.filter((line) => line.kind === "player").map((line) => line.text);
    expect(players).toEqual(["hello there"]);
    expect(still.view.spentUsd).toBe(spent);

    const stranger = await readSave(db, "bea", opened.view.id);
    expect(stranger.ok).toBe(false);
    if (!stranger.ok) expect(stranger.status).toBe(404);
  });

  it("rejects an unknown book", async () => {
    const result = await openGame(new MemoryPlayDb(), "ada", "nope", scripted());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });

  it("removes one save, keeps the money spent, and leaves other accounts alone", async () => {
    const db = new MemoryPlayDb();
    const opened = await openGame(db, "ada", "uk-life", scripted());
    if (!opened.ok) throw new Error(opened.error);
    const played = await takeTurn(db, "ada", opened.view.id, "hello there", scripted());
    if (!played.ok) throw new Error(played.error);
    const other = await openGame(db, "bea", "pirate", scripted());
    if (!other.ok) throw new Error(other.error);
    await db.charge("ada", opened.view.id, 1.25);
    const spent = await db.spent("ada");

    const removed = await removeSave(db, "ada", opened.view.id);
    expect(removed).toEqual({ ok: true });
    expect(await db.list("ada")).toEqual([]);
    expect(await db.spent("ada")).toBe(spent);
    expect(await db.windowTurns("ada", opened.view.id, null, 20)).toEqual({ turns: [], before: null });
    const gone = await readSave(db, "ada", opened.view.id);
    expect(gone.ok).toBe(false);
    if (!gone.ok) expect(gone.status).toBe(404);

    const stranger = await removeSave(db, "ada", other.view.id);
    expect(stranger.ok).toBe(false);
    if (!stranger.ok) expect(stranger.status).toBe(404);
    expect((await db.list("bea")).map((save) => save.id)).toEqual([other.view.id]);
    const blank = await removeSave(db, "ada", "  ");
    expect(blank.ok).toBe(false);
    if (!blank.ok) expect(blank.status).toBe(400);
  });
});

describe("testers", () => {
  const env = { [TESTER_EMAILS_ENV]: "Ada@Example.com, bea@example.com;cy@example.com\n dee@example.com" };

  it("knows a tester by the email on the server's list, whatever its case", () => {
    expect(isTester("ada@example.com", env)).toBe(true);
    expect(isTester(" BEA@example.com ", env)).toBe(true);
    expect(isTester("cy@example.com", env)).toBe(true);
    expect(isTester("dee@example.com", env)).toBe(true);
  });

  it("treats everyone else as a player, and everyone as a player when no list is set", () => {
    expect(isTester("eve@example.com", env)).toBe(false);
    expect(isTester("ada@example.co", env)).toBe(false);
    expect(isTester("", env)).toBe(false);
    expect(isTester(null, env)).toBe(false);
    expect(isTester("ada@example.com", {})).toBe(false);
    expect(isTester("", { [TESTER_EMAILS_ENV]: "" })).toBe(false);
    expect(isTester("", { [TESTER_EMAILS_ENV]: " , " })).toBe(false);
  });

  it("tells the library who is a tester", async () => {
    const db = new MemoryPlayDb();
    expect((await library(db, "ada", env, "ada@example.com")).tester).toBe(true);
    expect((await library(db, "eve", env, "eve@example.com")).tester).toBe(false);
    expect((await library(db, "ada", env)).tester).toBe(false);
  });

  it("sends a player the page without the debug figures", async () => {
    const db = new MemoryPlayDb();
    const opened = await openGame(db, "ada", "uk-life", scripted());
    if (!opened.ok) throw new Error(opened.error);
    expect(opened.view.debug?.turn).not.toBeNull();
    const plain = withoutDebug(opened.view);
    expect(plain.debug).toBeNull();
    expect(plain.lines).toEqual(opened.view.lines);
    expect(JSON.stringify(plain)).not.toContain("inputTokens");
    expect(opened.view.debug).not.toBeNull();
  });
});

describe("play balance", () => {
  it("says how much is left and when it is running low", () => {
    expect(balanceOf(0)).toEqual({ leftUsd: 5, usedFraction: 0, low: false, out: false });
    expect(balanceOf(1.25).leftUsd).toBe(3.75);
    expect(balanceOf(1.25).usedFraction).toBe(0.25);
    expect(balanceOf(4.49).low).toBe(false);
    expect(balanceOf(4.5).low).toBe(true);
    expect(balanceOf(4.99)).toMatchObject({ leftUsd: 0.01, low: true, out: false });
  });

  it("is out at the cap and past it, in step with the cap message", () => {
    expect(balanceOf(5)).toEqual({ leftUsd: 0, usedFraction: 1, low: false, out: true });
    expect(balanceOf(5.4)).toEqual({ leftUsd: 0, usedFraction: 1, low: false, out: true });
    expect(balanceOf(5).out).toBe(capMessage(5) !== null);
    expect(balanceOf(2, 2).out).toBe(true);
    expect(balanceOf(-1).leftUsd).toBe(5);
    expect(balanceOf(-1).usedFraction).toBe(0);
    expect(balanceOf(0, 0)).toEqual({ leftUsd: 0, usedFraction: 1, low: false, out: true });
  });
});

describe("models", () => {
  it("offers Grok beside Claude, and only when that provider's key is set", () => {
    expect(storyModelById("nope").id).toBe("claude-sonnet-4-6");
    expect(storyModelById("grok-4.7").provider).toBe("xai");
    expect(storyModelById("grok-4.7").cheap).toBe("grok-4.7");
    const choices = modelChoices({ ANTHROPIC_API_KEY: "k", XAI_API_KEY: " " });
    expect(choices.find((model) => model.id === "claude-sonnet-4-6")?.available).toBe(true);
    expect(choices.find((model) => model.id === "grok-4.7")?.available).toBe(false);
    expect(modelChoices({ XAI_API_KEY: "xai-key" }).find((model) => model.label === "Grok")?.available).toBe(true);
  });
});

describe("account", () => {
  it("accepts an email and a password of at least 6 characters", () => {
    expect(cleanAccount("  Ada@Example.com ", "secret")).toEqual({
      ok: true,
      email: "ada@example.com",
      password: "secret",
    });
    expect(cleanAccount("ada", "secret").ok).toBe(false);
    expect(cleanAccount("ada@example.com", "short").ok).toBe(false);
  });
});

describe("a long save", () => {
  it("shows the last page and walks back to the first line", async () => {
    const db = new MemoryPlayDb();
    const opened = await openGame(db, "ada", "uk-life", scripted());
    if (!opened.ok) throw new Error(opened.error);
    const inputs: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      const text = `hello ${i}`;
      inputs.push(text);
      const played = await takeTurn(db, "ada", opened.view.id, text, scripted());
      if (!played.ok) throw new Error(played.error);
    }
    const page = await readSave(db, "ada", opened.view.id);
    expect(page.ok).toBe(true);
    if (!page.ok) return;
    expect(page.view.before).toBeTruthy();
    expect(page.view.lines.some((line) => line.text === "hello 0")).toBe(false);
    expect(page.view.lines.some((line) => line.text === "hello 7")).toBe(true);
    expect(page.view.lines.length).toBeGreaterThanOrEqual(PAGE_MESSAGES);

    const seen = [...page.view.lines];
    let cursor = page.view.before;
    let guard = 0;
    while (cursor && guard < 20) {
      guard += 1;
      const older = await readHistory(db, "ada", opened.view.id, cursor);
      expect(older.ok).toBe(true);
      if (!older.ok) return;
      expect(older.page.before).not.toBe(cursor);
      seen.unshift(...older.page.lines);
      cursor = older.page.before;
    }
    expect(cursor).toBeNull();
    expect(seen.filter((line) => line.kind === "player").map((line) => line.text)).toEqual(inputs);
  });

  it("refuses to rewrite a line whose earlier page was not kept", async () => {
    const db = new MemoryPlayDb();
    const opened = await openGame(db, "ada", "uk-life", scripted());
    if (!opened.ok) throw new Error(opened.error);
    const first = await takeTurn(db, "ada", opened.view.id, "hello there", scripted());
    if (!first.ok) throw new Error(first.error);
    db.forgetStateBefore("ada", opened.view.id);
    const again = await redoTurn(db, "ada", opened.view.id, "goodbye then", scripted());
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.error).toMatch(/wasn't kept/);
    const still = await readSave(db, "ada", opened.view.id);
    expect(still.ok).toBe(true);
    if (!still.ok) return;
    expect(still.view.lines.some((line) => line.text === "hello there")).toBe(true);
  });
});

describe("earlier pages", () => {
  it("keeps a turn whole once the page has enough lines", () => {
    const turns = [
      { id: "a", input: "one", lines: [{ kind: "story" as const, text: "A" }] },
      { id: "b", input: "two", lines: [{ kind: "story" as const, text: "B" }] },
      { id: "c", input: "three", lines: [{ kind: "story" as const, text: "C" }] },
    ];
    const page = tailWindow(turns, 3, false);
    expect(page.turns.map((turn) => turn.id)).toEqual(["b", "c"]);
    expect(page.before).toBe("b");
    expect(tailWindow(turns, 10, false)).toEqual({ turns, before: null });
    expect(tailWindow([], 10, true)).toEqual({ turns: [], before: null });
  });

  it("reads the sentence inside a failed response, not the boolean flag", () => {
    expect(faultMessage({ data: { error: true, data: { error: "Corrupt save state (turn)" } } })).toBe(
      "Corrupt save state (turn)",
    );
    expect(faultMessage({ data: { error: "Sign in first." } })).toBe("Sign in first.");
    expect(faultMessage(null)).toMatch(/did not go through/);
  });
});

describe("rich text", () => {
  it("splits bold names out of the narration", () => {
    expect(richText("You see **Tomos** wave.")).toEqual([
      { bold: false, text: "You see " },
      { bold: true, text: "Tomos" },
      { bold: false, text: " wave." },
    ]);
  });
});
