export interface StoryPart {
  bold: boolean;
  text: string;
}

export type ThemeName = "dark" | "light";
export type FontName = "serif" | "sans";

export const TEXT_SIZES = [
  { value: "16px", label: "Small" },
  { value: "18px", label: "Medium" },
  { value: "20px", label: "Large" },
  { value: "22px", label: "Largest" },
] as const;

export const DEFAULT_TEXT_SIZE = "18px";

/** Keys the page reads before first paint, so they are spelled once. */
export const PREF_KEYS = {
  theme: "book-theme",
  textSize: "book-text-size",
  font: "book-font",
  model: "book-model",
  rail: "book-rail",
} as const;

/** Dark unless the reader chose light. */
export function readTheme(stored: unknown): ThemeName {
  return stored === "light" ? "light" : "dark";
}

export function readFont(stored: unknown): FontName {
  return stored === "sans" ? "sans" : "serif";
}

/** A size saved by an older build falls back to the default. */
export function readTextSize(stored: unknown): string {
  return TEXT_SIZES.some((size) => size.value === stored) ? (stored as string) : DEFAULT_TEXT_SIZE;
}

/**
 * Applies the saved theme, text size, font and sidebar width before the first paint.
 * It is inlined in the document head, so it repeats the rules above in plain script.
 */
export function prefsBootScript(): string {
  const sizes = TEXT_SIZES.map((size) => size.value);
  return [
    "(function(){try{var d=document.documentElement,l=localStorage;",
    `if(l.getItem(${JSON.stringify(PREF_KEYS.theme)})==="light")d.dataset.theme="light";`,
    `var s=l.getItem(${JSON.stringify(PREF_KEYS.textSize)});`,
    `if(${JSON.stringify(sizes)}.indexOf(s)>=0)d.style.setProperty("--reading-size",s);`,
    `if(l.getItem(${JSON.stringify(PREF_KEYS.font)})==="sans")d.dataset.font="sans";`,
    `if(l.getItem(${JSON.stringify(PREF_KEYS.rail)})==="1")d.dataset.rail="1";`,
    "}catch(e){}})();",
  ].join("");
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => word.length > 0).length;
}

/** The first `words` words of a line, keeping bold runs and the spacing between words. */
export function takeWords(parts: readonly StoryPart[], words: number): StoryPart[] {
  const out: StoryPart[] = [];
  let left = Math.max(0, Math.floor(words));
  for (const part of parts) {
    if (left <= 0) break;
    let kept = "";
    for (const piece of part.text.split(/(\s+)/)) {
      if (piece.length === 0) continue;
      if (/^\s+$/.test(piece)) {
        kept += piece;
        continue;
      }
      if (left <= 0) break;
      kept += piece;
      left -= 1;
    }
    if (kept.length > 0) out.push({ bold: part.bold, text: kept });
  }
  const last = out.at(-1);
  if (last && left <= 0) last.text = last.text.replace(/\s+$/, "");
  return out;
}

/** How many words to add on each tick, so a long reply still finishes in about `ticks` ticks. */
export function revealStep(totalWords: number, ticks = 110): number {
  return Math.max(1, Math.ceil(totalWords / Math.max(1, ticks)));
}

/** The part of an email before the at sign, for a greeting. */
export function nameOf(email: unknown): string {
  if (typeof email !== "string") return "Account";
  const local = email.trim().split("@")[0] ?? "";
  return local.length > 0 ? local : "Account";
}

export function initialOf(email: unknown): string {
  const first = Array.from(nameOf(email))[0] ?? "A";
  return first.toUpperCase();
}

/** "Today", "Yesterday", "3 days ago", then a date. An unreadable stamp gives an empty string. */
export function agoLabel(iso: string, now: Date = new Date()): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "";
  const day = 24 * 60 * 60 * 1000;
  const days = Math.floor((startOfDay(now) - startOfDay(then)) / day);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return then.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** A hue from 0 to 359 that stays the same for one book, for its drawn cover. */
export function coverHue(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 360;
  return hash;
}
