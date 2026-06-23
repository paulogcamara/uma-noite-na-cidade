// Gera manifest.json para uma cena de sequencia de quadros.
// O base_url e derivado da pasta (strip de "public/") para evitar mangling de path do MSYS.
// Uso: node build-manifest.mjs <pasta_publica> [width] [height]
// Ex:  node build-manifest.mjs public/media/act2/leap 1280 720
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [dir, w = "1280", h = "720"] = process.argv.slice(2);
if (!dir) {
  console.error("uso: node build-manifest.mjs <pasta_publica> [width] [height]");
  process.exit(1);
}
const base = "/" + dir.replace(/\\/g, "/").replace(/^public\//, "").replace(/\/$/, "");
const frames = readdirSync(dir).filter((f) => f.endsWith(".webp")).sort();
const manifest = { base, frames, width: Number(w), height: Number(h) };
writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`manifest.json: base=${base}, ${frames.length} quadros`);
