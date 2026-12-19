import { build } from "vite";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// Keep the public homepage at / and bundle the interactive tour at /tour/.
const outDir = resolve("dist/pages");
await build({
  configFile: false,
  root: "static",
  publicDir: resolve("public"),
  build: { outDir, emptyOutDir: true, rollupOptions: { input: resolve("static/tour/index.html") } },
});
await copyFile("static/index.html", resolve(outDir, "index.html"));
const css = await readFile("app/globals.css", "utf8");
await writeFile(resolve(outDir, "styles.css"), css.replace('@import "tailwindcss";', ""));
await writeFile(resolve(outDir, ".nojekyll"), "");
