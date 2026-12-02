import fs from "node:fs";
import path from "node:path";

const distPublic = path.resolve(import.meta.dirname, "..", "dist", "public");
const indexHtml = path.join(distPublic, "index.html");
const assetsDir = path.join(distPublic, "assets");

if (!fs.existsSync(indexHtml)) {
  console.error("FAIL: dist/public/index.html not found. Run vite build first.");
  process.exit(1);
}

const html = fs.readFileSync(indexHtml, "utf8");
if (!html.includes("<div id=\"root\">") && !html.includes("id=\"root\"")) {
  console.error("FAIL: root mount point missing in index.html");
  process.exit(1);
}

const assets = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];
const hasEntry = assets.some((f) => /^index-.*\.js$/.test(f));
const hasEditor = assets.some((f) => /^CVEditor-.*\.js$/.test(f));
const hasHome = assets.some((f) => /^Home-.*\.js$/.test(f));

if (!hasEntry || !hasEditor || !hasHome) {
  console.error("FAIL: expected split chunks (index, CVEditor, Home) missing in dist/public/assets");
  process.exit(1);
}

console.log(`SMOKE PASS: index.html + ${assets.length} asset chunks verified (entry, Home, CVEditor present).`);
