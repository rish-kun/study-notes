// Draw times and element counts of the three samples in node (no DOM), for SPEC.md 9.2.
import { render, initialState, model } from './graph-render.mjs';
import { compile } from './graph-core.mjs';
import { SAMPLES } from './samples.mjs';
for (const s of SAMPLES) {
  const st = initialState(s.spec);
  for (let i = 0; i < 200; i++) render(s.spec, st, 616); // warm up
  const t0 = performance.now();
  const N = 2000;
  for (let i = 0; i < N; i++) render(s.spec, st, 616);
  const ms = (performance.now() - t0) / N;
  const svg = render(s.spec, st, 616).svg;
  console.log(`${s.id.padEnd(24)} draw ${ms.toFixed(3)} ms   elements ${(svg.match(/<[a-z]/g) || []).length}   svg text ${(svg.length / 1024).toFixed(1)} KB`);
}
const f = compile('1 / ((1 - f) + f / P)', ['P', 'f']).fn;
const env = { f: 0.8, P: 1 };
let t0 = performance.now();
let acc = 0;
for (let k = 0; k < 1000; k++) for (let i = 0; i <= 160; i++) { env.P = 1 + i * 0.39; acc += f(env); }
console.log(`161 evaluations of the Amdahl rule: ${(((performance.now() - t0) / 1000) * 1000).toFixed(1)} microseconds`);
t0 = performance.now();
for (let k = 0; k < 20000; k++) compile('1 / ((1 - f) + f / P)', ['P', 'f']);
console.log(`one compile: ${(((performance.now() - t0) / 20000) * 1000).toFixed(1)} microseconds`);
