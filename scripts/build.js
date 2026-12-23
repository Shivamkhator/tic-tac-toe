// Builds a single standalone page: dist/index.html with the CSS and JavaScript inlined.
// Classic inline scripts work when the file is opened from disk (file://), where
// browsers block <script type="module"> loads.
//
// Run: bun run build

import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = (...parts) => join(root, ...parts);

const bundle = await Bun.build({
  entrypoints: [src("js", "main.js")],
  format: "iife",
  target: "browser",
  minify: true,
});
if (!bundle.success) {
  for (const log of bundle.logs) console.error(log);
  process.exit(1);
}
const js = await bundle.outputs[0].text();
if (js.includes("</script")) throw new Error("Bundled JavaScript contains '</script'; cannot inline safely.");

const css = await Bun.file(src("css", "styles.css")).text();
let html = await Bun.file(src("index.html")).text();

const cssTag = '<link rel="stylesheet" href="css/styles.css" />';
const jsTag = '<script type="module" src="js/main.js"></script>';
if (!html.includes(cssTag) || !html.includes(jsTag)) {
  throw new Error("index.html does not contain the expected css/js tags.");
}

html = html.replace(cssTag, () => `<style>\n${css}\n</style>`);
html = html.replace(jsTag, "");
html = html.replace("</body>", () => `<script>\n${js}\n</script>\n  </body>`);

await mkdir(src("dist"), { recursive: true });
await Bun.write(src("dist", "index.html"), html);
console.log(`Built dist/index.html (${html.length} bytes)`);
