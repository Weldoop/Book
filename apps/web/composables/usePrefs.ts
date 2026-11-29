import { DEFAULT_STORY_MODEL } from "~/shared/play";
import { DEFAULT_TEXT_SIZE, PREF_KEYS, readFont, readTextSize, readTheme } from "~/shared/reading";
import type { FontName, ThemeName } from "~/shared/reading";

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** A browser that refuses storage still gets the choice for this visit. */
function keep(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
}

export function usePrefs() {
  const theme = useState<ThemeName>("pref-theme", () => "dark");
  const textSize = useState<string>("pref-text-size", () => DEFAULT_TEXT_SIZE);
  const font = useState<FontName>("pref-font", () => "serif");
  const model = useState<string>("pref-model", () => DEFAULT_STORY_MODEL);

  function load(): void {
    theme.value = readTheme(stored(PREF_KEYS.theme));
    textSize.value = readTextSize(stored(PREF_KEYS.textSize));
    font.value = readFont(stored(PREF_KEYS.font));
    const savedModel = stored(PREF_KEYS.model);
    if (savedModel) model.value = savedModel;
  }

  function setTheme(next: ThemeName): void {
    theme.value = next;
    if (next === "dark") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    keep(PREF_KEYS.theme, next);
  }

  function setTextSize(next: string): void {
    const size = readTextSize(next);
    textSize.value = size;
    document.documentElement.style.setProperty("--reading-size", size);
    keep(PREF_KEYS.textSize, size);
  }

  function setFont(next: FontName): void {
    font.value = next;
    if (next === "serif") delete document.documentElement.dataset.font;
    else document.documentElement.dataset.font = next;
    keep(PREF_KEYS.font, next);
  }

  function setModel(id: string): void {
    model.value = id;
    keep(PREF_KEYS.model, id);
  }

  return { theme, textSize, font, model, load, setTheme, setTextSize, setFont, setModel };
}
