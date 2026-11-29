import { describe, expect, it } from "vitest";
import { richText } from "../shared/play.ts";
import {
  agoLabel,
  countWords,
  coverHue,
  DEFAULT_TEXT_SIZE,
  initialOf,
  nameOf,
  prefsBootScript,
  PREF_KEYS,
  readFont,
  readTextSize,
  readTheme,
  revealStep,
  takeWords,
  TEXT_SIZES,
} from "../shared/reading.ts";

describe("reading choices", () => {
  it("is dark and serif until the reader says otherwise", () => {
    expect(readTheme(null)).toBe("dark");
    expect(readTheme("light")).toBe("light");
    expect(readTheme("sepia")).toBe("dark");
    expect(readFont(null)).toBe("serif");
    expect(readFont("sans")).toBe("sans");
    expect(readFont("comic")).toBe("serif");
  });

  it("drops a text size an older build saved", () => {
    expect(readTextSize("20px")).toBe("20px");
    expect(readTextSize("19px")).toBe(DEFAULT_TEXT_SIZE);
    expect(readTextSize(undefined)).toBe(DEFAULT_TEXT_SIZE);
    expect(TEXT_SIZES.some((size) => size.value === DEFAULT_TEXT_SIZE)).toBe(true);
  });

  it("applies the saved choices before the first paint", () => {
    const store = new Map<string, string>([
      [PREF_KEYS.theme, "light"],
      [PREF_KEYS.textSize, "22px"],
      [PREF_KEYS.font, "sans"],
      [PREF_KEYS.rail, "1"],
    ]);
    const root = { dataset: {} as Record<string, string>, style: { setProperty: (name: string, value: string) => set.push([name, value]) } };
    const set: [string, string][] = [];
    const run = new Function("document", "localStorage", prefsBootScript());
    run({ documentElement: root }, { getItem: (key: string) => store.get(key) ?? null });
    expect(root.dataset).toEqual({ theme: "light", font: "sans", rail: "1" });
    expect(set).toEqual([["--reading-size", "22px"]]);
  });

  it("leaves the page as it is with nothing saved, a stale size, or no storage", () => {
    const root = { dataset: {} as Record<string, string>, style: { setProperty: () => { throw new Error("no size expected"); } } };
    const run = new Function("document", "localStorage", prefsBootScript());
    run({ documentElement: root }, { getItem: (key: string) => (key === PREF_KEYS.textSize ? "19px" : null) });
    expect(root.dataset).toEqual({});
    expect(() =>
      run({ documentElement: root }, { getItem: () => { throw new Error("storage refused"); } }),
    ).not.toThrow();
  });
});

describe("a reply that arrives a few words at a time", () => {
  const parts = richText("**Mara** looks up.\n\nThe kettle clicks off.");

  it("counts words across paragraphs", () => {
    expect(countWords("Mara looks up.\n\nThe kettle clicks off.")).toBe(7);
    expect(countWords("   ")).toBe(0);
  });

  it("keeps bold runs and the paragraph break", () => {
    expect(takeWords(parts, 0)).toEqual([]);
    expect(takeWords(parts, 1)).toEqual([{ bold: true, text: "Mara" }]);
    expect(takeWords(parts, 3)).toEqual([
      { bold: true, text: "Mara" },
      { bold: false, text: " looks up." },
    ]);
    expect(takeWords(parts, 4)).toEqual([
      { bold: true, text: "Mara" },
      { bold: false, text: " looks up.\n\nThe" },
    ]);
  });

  it("gives the whole line back once every word is out", () => {
    expect(takeWords(parts, 7)).toEqual(parts);
    expect(takeWords(parts, 500)).toEqual(parts);
    expect(takeWords(parts, -3)).toEqual([]);
  });

  it("does not change the line it was given", () => {
    const before = JSON.stringify(parts);
    takeWords(parts, 2);
    expect(JSON.stringify(parts)).toBe(before);
  });

  it("paces a long reply to finish in about the same time as a short one", () => {
    expect(revealStep(40)).toBe(1);
    expect(revealStep(0)).toBe(1);
    expect(revealStep(440)).toBe(4);
    expect(revealStep(100, 0)).toBe(100);
  });
});

describe("the account's name", () => {
  it("uses the part of the email before the at sign", () => {
    expect(nameOf("ada@example.com")).toBe("ada");
    expect(initialOf("ada@example.com")).toBe("A");
    expect(nameOf(" @example.com")).toBe("Account");
    expect(nameOf(null)).toBe("Account");
    expect(initialOf(undefined)).toBe("A");
  });
});

describe("when a save was last played", () => {
  const now = new Date(2026, 10, 29, 9, 0, 0);

  it("counts calendar days, not hours", () => {
    expect(agoLabel(new Date(2026, 10, 29, 0, 5, 0).toISOString(), now)).toBe("Today");
    expect(agoLabel(new Date(2026, 10, 28, 23, 55, 0).toISOString(), now)).toBe("Yesterday");
    expect(agoLabel(new Date(2026, 10, 26, 12, 0, 0).toISOString(), now)).toBe("3 days ago");
  });

  it("gives a date after a week, today for a clock that runs ahead, and nothing for a bad stamp", () => {
    expect(agoLabel(new Date(2026, 9, 11, 12, 0, 0).toISOString(), now)).toBe("11 Oct 2026");
    expect(agoLabel(new Date(2026, 10, 30, 12, 0, 0).toISOString(), now)).toBe("Today");
    expect(agoLabel("not a date", now)).toBe("");
  });
});

describe("a drawn cover", () => {
  it("keeps one hue per book", () => {
    expect(coverHue("uk-life")).toBe(coverHue("uk-life"));
    expect(coverHue("uk-life")).not.toBe(coverHue("pirate"));
    for (const id of ["uk-life", "pirate", "", "ünï"]) {
      expect(coverHue(id)).toBeGreaterThanOrEqual(0);
      expect(coverHue(id)).toBeLessThan(360);
    }
  });
});
