import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { locales, translate } from "../src/i18n/messages.ts";
import { organizers } from "../src/catalog/catalog.ts";
test("locale bundles provide complete interface messages and localized account guidance", () => {
  for (const [lang, bundle] of Object.entries(locales)) {
    assert.deepEqual(
      Object.keys(bundle.ui).sort(),
      Object.keys(locales.en.ui).sort(),
      lang,
    );
    for (const key of Object.keys(bundle.ui))
      assert.ok(
        bundle.ui[key].trim() && translate(lang, key) === bundle.ui[key],
      );
    for (const host of organizers.filter((o) => o.registrationGuide))
      assert.ok(translate(lang, host.registrationGuide!.instructions));
  }
  assert.deepEqual(
    Object.keys(locales).sort(),
    readdirSync("src/i18n/locales")
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.slice(0, -5))
      .sort(),
  );
  assert.equal(locales.ar.direction, "rtl");
  assert.equal(translate("xx", "filters"), "Filters");
  assert.match(
    organizers.find((o) => o.id === "DE")!.registrationGuide!.url,
    /mensa\.de\/register-guest-membership/,
  );
  assert.ok(!organizers.find((o) => o.id === "FB")!.registrationGuide);
});
test("source files do not contain positional translations", () => {
  for (const name of readdirSync("src", {
    recursive: true,
    encoding: "utf8",
  })) {
    if (!/\.tsx?$/.test(name)) continue;
    const source = readFileSync("src/" + name, "utf8");
    for (const [, key] of source.matchAll(/\bt\(\s*"([^"]+)"/g))
      assert.ok(Object.hasOwn(locales.en.ui, key), name + " missing " + key);
    assert.doesNotMatch(
      source,
      /"[^"\n|]+\|[^"\n|]+\|[^"\n|]+\|[^"\n|]+"/,
      name,
    );
  }
});
