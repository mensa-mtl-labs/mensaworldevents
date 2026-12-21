import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
export function getRouter() {
  return createRouter({
    routeTree,
    trailingSlash: "always",
    parseSearch: (text) => Object.fromEntries(new URLSearchParams(text)),
    stringifySearch: (query) => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(query))
        if (value != null) params.set(key, String(value));
      const text = params.toString().replaceAll("%2C", ",");
      return text ? "?" + text : "";
    },
    scrollRestoration: true,
    basepath: import.meta.env.BASE_URL,
  });
}
