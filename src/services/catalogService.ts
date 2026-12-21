import type { CatalogSnapshot } from "../catalog/catalogModel.ts";
import { createCatalog } from "../catalog/catalogIndex.ts";

export type CatalogSource = () => CatalogSnapshot | Promise<CatalogSnapshot>;

export function createCatalogService(source: CatalogSource) {
  async function read() {
    const snapshot = await source();
    return { snapshot, catalog: createCatalog(snapshot) };
  }

  // Scope the cache to this service. A failed request must be retryable.
  let pending: ReturnType<typeof read> | undefined;
  return {
    load() {
      pending ??= read().catch((error) => {
        pending = undefined;
        throw error;
      });
      return pending;
    },
  };
}

export function httpCatalogSource(
  endpoint: string,
  request: typeof fetch = fetch,
): CatalogSource {
  return async () => {
    const response = await request(endpoint);
    if (!response.ok)
      throw new Error("Catalog request failed (HTTP " + response.status + ")");
    const { catalogSchema } = await import("../catalog/catalogModel.ts");
    return catalogSchema.parse(await response.json());
  };
}
