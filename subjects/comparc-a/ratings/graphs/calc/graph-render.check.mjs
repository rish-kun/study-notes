// Self-check of the prototype renderer on the three sample graphs.
// Run: node graph-render.check.mjs
import { validateSpec } from './graph-core.mjs';
import { render, legend, table, summary, initialState, model, cursorStops, valueAt } from './graph-render.mjs';
import { SAMPLES, amdahl, blocks, stalls } from './samples.mjs';

let passed = 0;
let failed = 0;
const ok = (name, cond, detail = '') => {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name} ${detail}`);
  }
};

for (const s of SAMPLES) {
  ok(`${s.id} validates`, validateSpec(s.spec).length === 0, JSON.stringify(validateSpec(s.spec)));
  for (const w of [320, 616, 980]) {
    const st = initialState(s.spec);
    const r = render(s.spec, st, w);
    ok(`${s.id} at ${w}: no NaN or undefined in the markup`, !/NaN|undefined|Infinity/.test(r.svg), r.svg.match(/.{20}(NaN|undefined|Infinity).{20}/)?.[0]);
    ok(`${s.id} at ${w}: inside the box`, r.W === w && r.H >= 200 && r.H <= 420);
    const m = r.m;
    const stops = cursorStops(m);
    st.cursor = stops ? stops[1] : 16;
    const r2 = render(s.spec, st, w);
    ok(`${s.id} at ${w}: cursor readout`, r2.readout.includes('<b>') && !/NaN|undefined/.test(r2.readout), r2.readout);
    ok(`${s.id} at ${w}: table`, /<table/.test(table(s.spec, st, m)) && !/NaN|undefined/.test(table(s.spec, st, m)));
    ok(`${s.id}: summary`, summary(s.spec, st, m).length > 40);
  }
}

// the numbers on screen are the notes' numbers
{
  const st = initialState(amdahl.spec);
  const m = model(amdahl.spec, st);
  ok('amdahl at P = 16 is 4', Math.abs(valueAt(m.series[0], 16, st.params, 'P') - 4) < 1e-12);
  ok('amdahl limit is 5', Math.abs(m.readouts[0].value - 5) < 1e-12);
  ok('amdahl has no legend', legend(amdahl.spec, st, m) === '');
  st.params.f = 0.1;
  const m2 = model(amdahl.spec, st);
  ok('amdahl at f = 0.1, P = 2 is 20/19', Math.abs(valueAt(m2.series[0], 2, st.params, 'P') - 20 / 19) < 1e-12);
  ok('the limit line is on the scale at f = 0.8', render(amdahl.spec, initialState(amdahl.spec), 640).svg.includes('limit 5'));
  st.params.f = 0.95;
  ok('a limit above the scale says so', render(amdahl.spec, st, 640).svg.includes('off this scale'));
}
{
  const st = initialState(blocks.spec);
  const m = model(blocks.spec, st);
  ok('blocks: five ramp steps', m.series.map((s) => s.color).join() === 'r0,r1,r3,r4,r5');
  ok('blocks: cursor stops are the data', JSON.stringify(cursorStops(m)) === '[4,16,64,256]');
  ok('blocks: legend has five buttons', (legend(blocks.spec, st, m).match(/<button/g) || []).length === 5);
  st.hidden.k1 = true;
  const m2 = model(blocks.spec, st);
  ok('blocks: hiding a series keeps the others colours', m2.series.map((s) => s.color).join() === 'r0,r1,r3,r4,r5');
  ok('blocks: hidden series is not drawn', !render(blocks.spec, st, 640).svg.includes('data-s="k1"'));
}
{
  const st = initialState(stalls.spec);
  const m = model(stalls.spec, st);
  const tops = m.series[2].pts.map((p) => +(p[1] + p[2]).toFixed(3));
  ok('stalls: stack tops are the CPIs of the notes', JSON.stringify(tops) === '[3.376,2.376,4.752]', JSON.stringify(tops));
  ok('stalls: nine bars', (render(stalls.spec, st, 640).svg.match(/class="g-bar/g) || []).length === 9);
}

console.log(`graph render: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
