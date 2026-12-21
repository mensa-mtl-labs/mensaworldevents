import { createCatalogService } from "./catalogService.ts";
import { snapshot } from "./demoCatalog.ts";

// The static demo uses the same source during prerendering and in the browser.
export const catalogService = createCatalogService(() => snapshot);
