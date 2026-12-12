// Self-check of the sat-clique logic: the CX2-13 formula and its graph, the
// edge rule (equal literals joined, complementary ones not), every assignment
// of the slide formula, and the reduction itself (satisfiable exactly when
// the graph has a clique of size m) on many small formulas.
// publish.ts runs every *.check.ts of a pack folder.
// Run alone with: node <pack>/logic.check.ts
import {
  PRESETS,
  assignKey,
  drawSize,
  edges,
  evaluate,
  formulaKey,
  hasCliqueOfSizeM,
  isClique,
  layout,
  litText,
  parseAssign,
  parseFormula,
  satisfying,
  vertices,
} from './logic.ts';
import type { Formula } from './logic.ts';
import { KEYS } from './keys.ts';

let failed = 0;
let passed = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`);
  }
};
const must = (text: string): Formula => {
  const p = parseFormula(text);
  if (!p.ok) throw new Error(`parse failed: ${text}`);
  return p.f;
};

/* ==== the CX2-13 formula ==== */
{
  const f = must(PRESETS['cx2-13'].formula);
  eq('cx2-13: clauses', f.clauses.map((c) => c.map(litText).join(' ∨ ')), ['x1 ∨ ¬x2 ∨ x3', '¬x1 ∨ x3 ∨ ¬x4', 'x2 ∨ ¬x3 ∨ x4']);
  eq('cx2-13: variables', f.n, 4);
  const vs = vertices(f);
  const es = edges(vs);
  eq('cx2-13: 9 vertices', vs.length, 9);
  // 27 pairs across clauses, minus x1/¬x1, ¬x2/x2, x3/¬x3 (twice), ¬x4/x4
  eq('cx2-13: 22 edges', es.length, 22);
  eq('cx2-13: no edge inside a clause', es.some(([a, b]) => vs[a].clause === vs[b].clause), false);
  eq('cx2-13: x3 of clause 1 joined to x3 of clause 2', es.some(([a, b]) => a === 2 && b === 4), true);
  eq('cx2-13: x1 and ¬x1 not joined', es.some(([a, b]) => a === 0 && b === 3), false);

  const sat = satisfying(f);
  let agree = true;
  for (let mask = 0; mask < 16; mask++) {
    const bits = mask.toString(2).padStart(4, '0');
    const ev = evaluate(f, vs, parseAssign(bits, 4));
    const isSat = sat.includes(bits);
    if (isSat !== (ev.clique !== null)) agree = false;
    if (ev.clique && (ev.clique.length !== 3 || !isClique(ev.clique, es))) agree = false;
    if (!ev.clique && ev.falseClause < 0) agree = false;
  }
  eq('cx2-13: each assignment gives a 3-clique exactly when it satisfies', agree, true);
  eq('cx2-13: satisfying assignments', sat.length, 10);
  eq('cx2-13: graph has a clique of size 3', hasCliqueOfSizeM(f, vs, es), true);

  const e0 = evaluate(f, vs, parseAssign(PRESETS['cx2-13'].assign, 4));
  eq('cx2-13 default 0000: clique ¬x2, ¬x1, ¬x3', e0.clique?.map((id) => litText(vs[id].lit)), ['¬x2', '¬x1', '¬x3']);
  const e1 = evaluate(f, vs, parseAssign('0100', 4));
  eq('cx2-13 0100: clause 1 false', [e1.falseClause, e1.clique], [0, null]);
  const e2 = evaluate(f, vs, parseAssign('1100', 4));
  eq('cx2-13 1100: clique x1, ¬x4, x2', e2.clique?.map((id) => litText(vs[id].lit)), ['x1', '¬x4', 'x2']);
}

/* ==== the edge rule ==== */
{
  const same = must('x1;x1');
  eq('equal literals in different clauses are joined', edges(vertices(same)).length, 1);
  const comp = must('x1;~x1');
  eq('complementary literals are not joined', edges(vertices(comp)).length, 0);
  eq('x1 and not x1: unsatisfiable and no 2-clique', [satisfying(comp).length, hasCliqueOfSizeM(comp, vertices(comp), edges(vertices(comp)))], [0, false]);
}

/* ==== the reduction on many small formulas (fixed pseudo random) ==== */
{
  let seed = 12345;
  const rnd = (k: number) => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return (seed >>> 16) % k;
  };
  let wrong = 0;
  let unsat = 0;
  for (let t = 0; t < 400; t++) {
    const m = 1 + rnd(6);
    const n = 1 + rnd(3);
    const cl: string[] = [];
    for (let i = 0; i < m; i++) {
      const size = 1 + rnd(t % 2 ? 2 : 3);
      const lits: string[] = [];
      for (let j = 0; j < size; j++) lits.push(`${rnd(2) ? '~' : ''}x${1 + rnd(n)}`);
      cl.push(lits.join(','));
    }
    const f = must(cl.join(';'));
    const vs = vertices(f);
    const es = edges(vs);
    const isSat = satisfying(f).length > 0;
    if (!isSat) unsat++;
    if (isSat !== hasCliqueOfSizeM(f, vs, es)) wrong++;
  }
  eq('reduction: satisfiable exactly when a clique of size m exists (400 formulas)', wrong, 0);
  eq('reduction: the sample holds unsatisfiable formulas too', unsat >= 20, true);
}

/* ==== parsing ==== */
eq('parse with spaces and ¬', formulaKey(must(' x1 , ¬x2 ; x3 ')), 'x1,~x2;x3');
eq('parse: bad literal', parseFormula('x1,y2'), { ok: false, err: { kind: 'literal', text: 'y2' } });
eq('parse: too many literals', parseFormula('x1,x2,x3,x4'), { ok: false, err: { kind: 'lits', clause: 1, max: 3 } });
eq('parse: too many clauses', parseFormula('x1;x1;x1;x1;x1;x1;x1'), { ok: false, err: { kind: 'clauses', max: 6 } });
eq('parse: x9 too large', parseFormula('x9'), { ok: false, err: { kind: 'vars', max: 8 } });
eq('parse: empty', parseFormula(' '), { ok: false, err: { kind: 'empty' } });
eq('assign padded with 0', assignKey(parseAssign('1', 3)), '100');
eq('assign cut to n', assignKey(parseAssign('10101', 2)), '10');

/* ==== layout stays inside the drawing ==== */
{
  let inside = true;
  let apart = true;
  for (const width of [280, 300, 360, 419, 480, 560, 900]) {
    for (let m = 1; m <= 6; m++) {
      const { w, h, r } = drawSize(width, m);
      const f = must(Array.from({ length: m }, () => 'x1,x2,x3').join(';'));
      const pts = layout(vertices(f), m, w, h, r);
      if (!pts.every((p) => p.x >= r && p.x <= w - r && p.y >= r && p.y <= h - r)) inside = false;
      for (let a = 0; a < pts.length; a++)
        for (let b = a + 1; b < pts.length; b++) if (Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y) < 2 * r + 4) apart = false;
    }
  }
  eq('layout: vertices inside the drawing for 1 to 6 clauses', inside, true);
  eq('layout: vertices never overlap', apart, true);
}

/* ==== keys.ts agrees with the presets ==== */
{
  const K = KEYS['sat-clique'];
  const re = (spec: string) => new RegExp(spec.replace(/^regex:/, ''));
  eq('keys: preset', K.preset, `oneOf:${Object.keys(PRESETS).join('|')}`);
  for (const v of [PRESETS['cx2-13'].formula, 'x1,x2,x3;~x1,~x3,x4', 'x1', '~x8;x2,x3']) eq(`keys: formula ${v} allowed`, re(K.formula).test(v), true);
  for (const v of ['x1,x2,x3,x4', 'x9', 'x1;;x2', 'y1', 'x1 ,x2']) eq(`keys: formula ${v} refused`, re(K.formula).test(v), false);
  for (const v of ['0110', '0', '11111111']) eq(`keys: assign ${v} allowed`, re(K.assign).test(v), true);
  for (const v of ['012', '', '111111111']) eq(`keys: assign "${v}" refused`, re(K.assign).test(v), false);
  // everything the key check accepts, the widget parses
  eq('keys: accepted formulas parse', ['x1,x2,x3;~x1,~x3,x4', '~x8;x2,x3'].every((v) => parseFormula(v).ok), true);
}

console.log(`sat-clique widget: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
