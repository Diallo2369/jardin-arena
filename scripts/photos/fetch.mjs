// Télécharge les photos Wikimedia Commons listées dans PHOTOS (src/lib/jardin.js)
// et les enregistre en 840×630 dans public/photos. Lancé par GitHub Actions (branche photos).
import fs from "node:fs";
import sharp from "sharp";
const src = fs.readFileSync("src/lib/jardin.js", "utf8");
const PHOTOS = JSON.parse(src.match(/const PHOTOS=(\{.*?\});\n/)[1]);
let n = 0;
for (const [id, f] of Object.entries(PHOTOS)) {
  const out = `public${f.src}`;
  if (!f.fichier || fs.existsSync(out)) continue;
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f.fichier)}?width=1280`;
  const r = await fetch(url, { headers: { "User-Agent": "JardinArena/1.0 (contact@jardinarena.fr)" } });
  if (!r.ok) { console.error("échec", id, r.status); process.exitCode = 1; continue; }
  const buf = Buffer.from(await r.arrayBuffer());
  await sharp(buf).rotate().resize(840, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 78, mozjpeg: true }).toFile(out);
  console.log("ok", id); n++;
  await new Promise(r => setTimeout(r, 1500));
}
console.log(n, "photo(s) ajoutée(s)");
