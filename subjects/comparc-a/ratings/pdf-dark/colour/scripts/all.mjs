// Every slide of the course rendered dark: contact sheets and the plan of each slide.
//   node all.mjs [dark|night]
import fs from 'node:fs';
import { SLIDES, TMP, resize, grid, writePNG } from './lib.mjs';
import { renderDark } from './dark.mjs';
const theme = process.argv[2] || 'dark';
const idx = JSON.parse(fs.readFileSync(SLIDES + '/index.json', 'utf8'));
const keys = idx.order;
const plans = {};
const per = 48;
let t = 0;
for (let s = 0; s * per < keys.length; s++) {
  const thumbs = [];
  for (const k of keys.slice(s * per, (s + 1) * per)) {
    const t0 = performance.now();
    const r = renderDark(k, theme);
    t += performance.now() - t0;
    plans[k] = r.plan;
    thumbs.push(resize(r.img, 160, 90));
  }
  writePNG(`${TMP}/sheets/${theme}-${s}.png`, grid(thumbs, 8, 4, [70, 70, 76]));
}
fs.writeFileSync(`${TMP}/plans.json`, JSON.stringify(plans));
const isLogo = (b) => b.y < 2 && b.x > 900 && b.h < 90;
let whole = 0, withKeep = 0, panels = 0;
for (const [k, p] of Object.entries(plans)) {
  if (p.mode === 'keep') { whole++; console.log(k, 'whole slide kept:', p.why); continue; }
  const ks = p.keep.filter((b) => !isLogo(b));
  if (ks.length) { withKeep++; console.log(k, 'keeps', ks.map((b) => `${b.why} ${Math.round(b.w)}x${Math.round(b.h)}`).join(', '), p.fold.length ? `panels ${p.fold.length}` : ''); }
  panels += p.fold.length;
}
console.log({ slides: keys.length, whole, withKeep, panels, msPerSlide: (t / keys.length).toFixed(0) });
