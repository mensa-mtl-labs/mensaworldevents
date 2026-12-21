import { catalogSchema } from "./src/catalog/catalogModel.ts";
import { snapshot, majorGatherings } from "./src/catalog/catalog.ts";
import { staticPaths } from "./src/navigation/paths.ts";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
// Fail before generating static pages. The browser only imports the schema's types.
catalogSchema.parse(snapshot);
majorGatherings(snapshot.events);
const base = (process.env.BASE_PATH || "/").replace(/\/$/, "");
export default defineConfig({
  base: base + "/",
  plugins: [
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoStaticPathsDiscovery: false,
        concurrency: 6,
      },
      pages: staticPaths().map((path) => ({ path: base + path })),
    }),
    react(),
    tailwind(),
  ],
});
