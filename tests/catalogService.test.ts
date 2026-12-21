import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createCatalogService,
  httpCatalogSource,
} from "../src/services/catalogService.ts";
import { snapshot } from "../src/data/demo/demoCatalog.ts";

test("the local object and its indexes are shared across consumers", async () => {
  const service = createCatalogService(() => snapshot);
  const result = await service.load();
  assert.equal(result.snapshot, snapshot);
  assert.equal(result.catalog.event("mwe-102"), snapshot.events[1]);
  assert.equal(await service.load(), result);
});

test("concurrent consumers share one validated HTTP request", async () => {
  let calls = 0;
  const remote = structuredClone(snapshot);
  remote.events[1].venue = "Remote venue";
  const service = createCatalogService(
    httpCatalogSource("https://example.org/catalog", async (url) => {
      calls++;
      assert.equal(url, "https://example.org/catalog");
      return Response.json(remote);
    }),
  );
  const [a, b] = await Promise.all([service.load(), service.load()]);
  assert.equal(calls, 1);
  assert.equal(a, b);
  assert.equal(a.catalog.event("mwe-102")?.venue, "Remote venue");
  assert.equal(a.catalog.children("mwe-102").length, 3);
});

test("HTTP errors and malformed data are not cached or replaced by demo records", async () => {
  const replies = [
    new Response(null, { status: 503 }),
    Response.json({ events: [] }),
    Response.json(snapshot),
  ];
  const service = createCatalogService(
    httpCatalogSource("https://example.org/catalog", async () =>
      replies.shift()!,
    ),
  );
  await assert.rejects(service.load(), /503/);
  await assert.rejects(service.load(), { name: "ZodError" });
  assert.equal(
    (await service.load()).snapshot.events.length,
    snapshot.events.length,
  );
});
