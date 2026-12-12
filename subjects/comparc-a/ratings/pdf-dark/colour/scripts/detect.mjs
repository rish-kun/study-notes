// Classify every embedded image of every slide and every page as a whole.
//   node detect.mjs            (summary, and the full table in /tmp/pdfdark-colour/regions.json)
//   node detect.mjs L1 L7      (only those decks, with one line per image)
import fs from 'node:fs';
import { SLIDES, TMP, readSlide } from './lib.mjs';
import { readImageBoxes, features, classify, pageIsDark } from './regions.mjs';
const idx = JSON.parse(fs.readFileSync(SLIDES + '/index.json', 'utf8'));
const only = process.argv.slice(2);
const decks = Object.keys(idx.decks).filter((d) => !only.length || only.includes(d));
const out = {};
const tally = {};
for (const deck of decks) {
  const boxes = readImageBoxes(`${TMP}/pdfxml/${deck}/d.xml`, idx.decks[deck].width);
  for (let n = 1; n <= idx.decks[deck].count; n++) {
    const key = `${deck}-${n}`;
    const img = readSlide(key);
    const pf = features(img, null);
    const entry = { dark: pageIsDark(pf), page: pf, images: [] };
    for (const b of boxes[n] || []) {
      const f = features(img, b);
      const c = classify(f);
      entry.images.push({ box: [b.x, b.y, b.w, b.h].map((v) => Math.round(v)), ...c, f });
      const t = `${c.mode}:${c.why}`;
      tally[t] = (tally[t] || 0) + 1;
      // the banner logo is on every slide: do not print it each time
      const isLogo = b.y < 2 && b.x > 900 && b.h < 90;
      if (only.length && f && !isLogo) {
        console.log(
          key.padEnd(7), c.mode.padEnd(5), c.why.padEnd(12), JSON.stringify(entry.images.at(-1).box).padEnd(22),
          `light ${f.light.toFixed(2)} mid ${f.mid.toFixed(2)} dark ${f.dark.toFixed(2)} sat ${f.sat.toFixed(2)} flat ${f.flat.toFixed(2)} buckets ${String(f.buckets).padStart(3)} median ${f.median}`,
        );
      }
    }
    if (entry.dark) console.log(key, 'PAGE IS DARK', `median ${pf.median}`);
    out[key] = entry;
  }
}
console.log(tally);
fs.writeFileSync(`${TMP}/regions${only.length ? '-' + only.join('-') : ''}.json`, JSON.stringify(out));
