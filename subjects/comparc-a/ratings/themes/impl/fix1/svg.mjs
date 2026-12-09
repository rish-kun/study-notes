import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const { darkSvg, FIG_PALETTES } = await import(path.resolve(process.argv[3]));
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));
const srcs = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8'));
let bytes = 0; for (const s of srcs) bytes += s.length;
for (const pal of ['dark', 'dusk', 'contrast']) {
  for (let rep = 0; rep < 2; rep++) {
    const t0 = performance.now();
    let max = 0;
    for (const s of srcs) { const a = performance.now(); darkSvg(s, FIG_PALETTES[pal]); max = Math.max(max, performance.now() - a); }
    console.log(`${pal} run ${rep + 1}: ${files.length} svgs, ${(bytes / 1e6).toFixed(1)} MB, total ${(performance.now() - t0).toFixed(1)} ms, max one ${max.toFixed(1)} ms`);
  }
}
