// The tasks of one cold full size dark job on L4-10, as make() slices them
// (node, the decode left out): before FIX1 (one rim slice a task), after
// (rim slices until PASS_SLICE ms), and after with the rims built ahead.
import path from 'node:path';
const [app, libp, mode] = process.argv.slice(2);
const D = await import(path.resolve(app, 'src/lib/slideDark.ts'));
const P = await import(path.resolve(app, 'src/lib/slidePixels.ts'));
const L = await import(path.resolve(libp));
const s = L.loadSlide('L4-10');
const now = () => performance.now();
const tasks = []; let t = now();
const cut = () => { tasks.push(now() - t); t = now(); };
if (mode === 'ahead') { while (!D.prepareRim('dark', 200, 4)); t = now(); }
const px = new Uint8ClampedArray(s.rgba); cut(); // the pixels task (decode is off thread)
for (;;) {
  const t0 = now(); let done = false;
  if (mode === 'before') done = D.prepareRim('dark', 200, 4);
  else do done = D.prepareRim('dark', 200, 4); while (!done && now() - t0 < 8);
  if (done) break; cut();
}
D.getDarkener('dark'); cut();
const run = D.getDarkener('dark').start(px, px, s.w, s.h, D.scalePlan(s.plan, 1, 1, s.w, s.h));
let slice = now();
for (let d = false; !d; ) { d = run.step(90); if (!d && now() - slice >= 8) { cut(); slice = now(); } }
cut();
P.encodeBmpInto(px, s.w, s.h); cut();
const sum = tasks.reduce((a, b) => a + b, 0);
console.log(`${mode}: ${tasks.length} tasks (${tasks.length - 1} yields), main thread ${sum.toFixed(0)} ms, longest task ${Math.max(...tasks).toFixed(1)} ms`);
