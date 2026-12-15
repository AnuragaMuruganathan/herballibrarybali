// Builds every responsive picture on this computer, so Vercel never has to resize one.
// Usage: node scripts/images.mjs <folder with the original pictures>
// Reads  <folder>/places/*.webp and <folder>/dishes/*; writes public/img/*-<width>.webp and src/data/images.json
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const from = process.argv[2];
if (!from) { console.error("Give the folder that holds the original pictures."); process.exit(1); }

// Only pictures the page uses. The last number is the widest the layout ever needs.
const places = {
  "big-brekky": 1600, "chicken-salad": 1600, "moringa-soup": 1600, "cheese-sambal": 1600, "poke-bowl": 1600, "sea-platter": 1600, cheesecake: 1600,
  "smoothie-bowl": 1600, "healing-roots": 1600, christmas: 800, "new-year": 800, "botanical-bbq": 480, brunch: 480, "cloud-matcha": 480, "protein-series": 480,
  "cooking-class": 1600, "floating-breakfast": 1600, "high-tea": 1600, "romantic-dinner": 800,
  "green-table-wide": 1600, "yoga-bale-wide": 1600, terrace: 1800, "reading-shelf": 1500,
};
// Two dishes double as book covers, so they keep their full size.
const covers = ["CHICKEN-TACOS", "BALSAMIC-ZUCCHINI"];
const menu = JSON.parse(readFileSync("src/data/menu.json", "utf8"));
const dishes = [...new Set(menu.flatMap((c) => c.dishes.map((d) => d.img)))];

await rm("public/img", { recursive: true, force: true });
await mkdir("public/img", { recursive: true });
const manifest = {};
let total = 0;

async function make(src, name, widths, quality) {
  const meta = await sharp(src).metadata();
  const w = [...new Set(widths.map((x) => Math.min(x, meta.width)))].sort((a, b) => a - b);
  for (const width of w) {
    const out = `public/img/${name}-${width}.webp`;
    await sharp(src).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(out);
    total += (await stat(out)).size;
  }
  manifest[name] = { w, h: Math.round((w.at(-1) * meta.height) / meta.width) };
}

for (const [name, max] of Object.entries(places)) await make(path.join(from, "places", `${name}.webp`), name, [480, 960, max].filter((x) => x <= max), 72);
for (const file of dishes) await make(path.join(from, "dishes", file), `dish-${path.parse(file).name.toLowerCase()}`, covers.includes(path.parse(file).name) ? [560, 800] : [560], 70);

await writeFile("src/data/images.json", JSON.stringify(manifest));
console.log(`${Object.keys(manifest).length} pictures, ${(total / 1048576).toFixed(1)} MB`);
