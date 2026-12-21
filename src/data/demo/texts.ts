import en from "./texts/en.json" with { type: "json" };
import fr from "./texts/fr.json" with { type: "json" };
import zh from "./texts/zh.json" with { type: "json" };
import ar from "./texts/ar.json" with { type: "json" };

// Organizer translations are independent of the portal's interface languages.
const texts = { fr, en, zh, ar };
export const demoLanguages = Object.keys(texts);
export type Localized = Record<string, string>;
export function copy(key: keyof typeof en): Localized {
  return Object.fromEntries(
    Object.entries(texts).map(([lang, strings]) => [lang, strings[key]]),
  );
}
