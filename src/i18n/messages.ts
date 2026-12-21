type LocaleBundle = {
  name: string;
  tag: string;
  direction: string;
  ui: Record<string, string>;
};
// Vite bundles the same JSON files that Node reads during prerender configuration and tests.
function loadBundles(): Record<string, LocaleBundle> {
  if (import.meta.env) {
    return import.meta.glob<LocaleBundle>("./locales/*.json", {
      eager: true,
      import: "default",
    });
  }
  const fs = process.getBuiltinModule("fs")!;
  const directory = new URL(/* @vite-ignore */ "./locales/", import.meta.url);
  return Object.fromEntries(
    fs
      .readdirSync(directory)
      .filter((name) => name.endsWith(".json"))
      .map((name) => [
        name,
        JSON.parse(fs.readFileSync(new URL(name, directory), "utf8")),
      ]),
  );
}
export const locales: Record<string, LocaleBundle> = Object.fromEntries(
  Object.entries(loadBundles()).map(([file, messages]) => [
    file.split("/").at(-1)!.slice(0, -5),
    messages,
  ]),
);
const en = locales.en;
export const languages = Object.keys(locales);
export function translate(lang: string, key: string | Record<string, string>) {
  if (typeof key !== "string")
    return key[lang] ?? key.en ?? Object.values(key)[0] ?? "";
  const ui = locales[lang]?.ui;
  if (ui && Object.hasOwn(ui, key)) return ui[key];
  return Object.hasOwn(en.ui, key) ? en.ui[key] : key;
}
