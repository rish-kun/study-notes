// Main-thread pieces of one cold full size dark job (node, no decoder):
// the palette's rim tables in RIM_SLICE slices, the pass in PASS_ROWS steps,
// the BMP. Run: node job.mjs <web-app> <lib.mjs> [key] [palette]
import path from 'node:path';
const [app, libp, key = 'L4-10', pal = 'dark'] = process.argv.slice(2);
const D = await import(path.resolve(app, 'src/lib/slideDark.ts'));
const P = await import(path.resolve(app, 'src/lib/slidePixels.ts'));
const L = await import(path.resolve(libp));
const s = L.loadSlide(key);
const now = () => performance.now();
let t = now(), slices = 0, maxSlice = 0;
for (;;) { const a = now(); const done = D.prepareRim(pal, 200, 4); slices++; maxSlice = Math.max(maxSlice, now() - a); if (done) break; }
const rims = now() - t;
t = now(); const pass = D.getDarkener(pal); const memo = now() - t;
const data = new Uint8ClampedArray(s.rgba);
t = now();
const run = pass.start(data, data, s.w, s.h, D.scalePlan(s.plan, 1, 1, s.w, s.h));
let steps = 0, maxStep = 0;
for (let done = false; !done; ) { const a = now(); done = run.step(90); steps++; maxStep = Math.max(maxStep, now() - a); }
const passMs = now() - t;
t = now(); P.encodeBmpInto(data, s.w, s.h); const bmp = now() - t;
// a second slide with everything warm
const data2 = new Uint8ClampedArray(s.rgba);
t = now(); const run2 = pass.start(data2, data2, s.w, s.h, D.scalePlan(s.plan, 1, 1, s.w, s.h)); for (let d = false; !d; ) d = run2.step(90); const warm = now() - t;
console.log(`${key} ${s.w}x${s.h} ${pal}: rims ${rims.toFixed(1)} ms in ${slices} slices (longest ${maxSlice.toFixed(1)}), memo ${memo.toFixed(1)}, pass ${passMs.toFixed(1)} ms in ${steps} steps (longest ${maxStep.toFixed(1)}), bmp ${bmp.toFixed(1)}; warm pass ${warm.toFixed(1)} ms`);
