/* Runs after `vite build`: writes the page's text into dist/index.html, so
   crawlers that don't run JavaScript can read it too. */
import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

// The few browser features the app reads while rendering. Reduced motion is on, to skip the intro.
globalThis.window = globalThis;
globalThis.matchMedia = query => ({ matches: query.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} });
globalThis.scrollY = 0;
globalThis.innerWidth = 1280;
globalThis.innerHeight = 800;
globalThis.location = { hash: "" };

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
try {
  const { default: App } = await vite.ssrLoadModule("/src/App.jsx");
  const html = renderToString(createElement(App));
  if (!html.includes("<h1")) throw new Error("Pre-rendered page has no <h1>");

  const file = "dist/index.html", page = await readFile(file, "utf8"), slot = '<div id="root"></div>';
  if (!page.includes(slot)) throw new Error(`${slot} not found in ${file}`);
  await writeFile(file, page.replace(slot, () => `<div id="root" data-prerendered>${html}</div>`));
  console.log(`Pre-rendered ${file} (${Math.round(html.length / 1024)} kB)`);
} finally {
  await vite.close();
}
