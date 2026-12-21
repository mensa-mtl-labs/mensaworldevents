import Portal from "../app/Portal";
import {
  HeadContent,
  Scripts,
  ClientOnly,
  createRootRoute,
} from "@tanstack/react-router";
import "@fontsource-variable/manrope";
import "../styles/style.css";
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mensa World Events" },
    ],
    links: [{ rel: "icon", href: import.meta.env.BASE_URL + "globe.svg" }],
  }),
  component: () => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <ClientOnly fallback={<p>Mensa World Events…</p>}>
          <Portal />
        </ClientOnly>
        <Scripts />
      </body>
    </html>
  ),
});
