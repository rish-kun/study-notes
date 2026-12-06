// Self-check of the ilp pack logic: every check case of
// /tmp/comparc-widgets/PROPOSAL.md for loop-stalls (3.5) and tomasulo (3.6),
// plus each preset's expected output. publish.ts runs every *.check.ts of a
// pack folder. Run alone with: node <pack>/logic.check.ts
import {
  LOOP_DEFAULT_TABLE,
  LOOP_PRESETS,
  T_DEFAULTS,
  T_PRESETS,
  fmt,
  needsRob,
  parseLoop,
  parseLoopLine,
  parseProgram,
  registersOf,
  run,
  scheduleLoop,
} from './logic.ts';
import type { LoopInstr, LoopTable, TInstr, TOpts, TResult } from './logic.ts';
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

/* ==== loop-stalls ==== */
const loop = (text: string): LoopInstr[] => {
  const p = parseLoop(text);
  if ('error' in p) throw new Error(`parseLoop: ${p.error} on line ${p.line}`);
  return p.instrs;
};
const sched = (text: string, t: Partial<LoopTable> = {}) => scheduleLoop(loop(text), { ...LOOP_DEFAULT_TABLE, ...t });
{
  const a = sched(LOOP_PRESETS['l37-18'].listing);
  eq('loop l37-18 cycles', a.cycles, [1, 3, 6, 7, 9]);
  eq('loop l37-18 total, stalls', [a.total, a.stalls], [9, 4]);
  eq('loop l37-18 waits', a.waits.map((w) => [w.index, w.on, w.reg, w.row, w.stalls]), [
    [1, 0, 'F0', 'loadfp', 1],
    [2, 1, 'F4', 'fpstore', 2],
    [4, 3, 'R1', 'intbr', 1],
  ]);

  const b = sched(LOOP_PRESETS['l37-19'].listing);
  eq('loop l37-19 cycles', b.cycles, [1, 2, 3, 6, 7]);
  eq('loop l37-19 total, stalls', [b.total, b.stalls], [7, 2]);

  const c = sched(LOOP_PRESETS['l37-20'].listing);
  eq('loop l37-20 cycles', c.cycles, [1, 3, 6, 7, 9, 12, 13, 15, 18, 19, 21, 24, 25, 27]);
  eq('loop l37-20 total', c.total, 27);
  eq('loop l37-20 per iteration', fmt(c.total / LOOP_PRESETS['l37-20'].copies), '6.75');

  const d = sched(LOOP_PRESETS['l37-22'].listing);
  eq('loop l37-22 cycles', d.cycles, Array.from({ length: 14 }, (_, i) => i + 1));
  eq('loop l37-22 total, stalls', [d.total, d.stalls], [14, 0]);
  eq('loop l37-22 per iteration', fmt(d.total / LOOP_PRESETS['l37-22'].copies), '3.5');

  const l3717 = LOOP_PRESETS['l37-18'].listing.replace('S.D F4,0(R1)', 'S.D 0(R1),F4');
  eq('loop l37-18 with S.D 0(R1),F4 (L37-17 order)', sched(l3717).cycles, [1, 3, 6, 7, 9]);
  eq('loop l37-18 fpstore 3', sched(LOOP_PRESETS['l37-18'].listing, { fpstore: 3 }).cycles, [1, 3, 7, 8, 10]);
  eq('loop l37-18 intbr 0', sched(LOOP_PRESETS['l37-18'].listing, { intbr: 0 }).cycles, [1, 3, 6, 7, 8]);

  const sd = parseLoopLine('S.D F4,0(R1)');
  eq('parseLoop S.D F4,0(R1)', 'error' in sd ? sd : [sd.cls, sd.dst, sd.src], ['store', null, ['F4', 'R1']]);
  const da = parseLoopLine('DADDUI R1,R1,#-8');
  eq('parseLoop DADDUI R1,R1,#-8', 'error' in da ? da : [da.cls, da.dst, da.src], ['int', 'R1', ['R1']]);
  eq('parseLoop unknown mnemonic', parseLoop('L.D F0,0(R1)\nFOO F1,F2'), { error: 'op', line: 2 });
  eq('parseLoop bad operands', parseLoop('ADD.D F4,F0'), { error: 'operands', line: 1 });
  eq('parseLoop empty', parseLoop(' \n; only a comment\n'), { error: 'empty', line: 0 });
  const nodot = sched('LD F0,0(R1)\nADDD F4,F0,F2\nSD F4,0(R1)\nDADDUI R1,R1,-8\nBNEZ R1,Loop');
  eq('loop dots optional', nodot.cycles, [1, 3, 6, 7, 9]);
  eq('loop presets copies', Object.values(LOOP_PRESETS).map((p) => p.copies), [1, 1, 4, 4]);
}

/* ==== tomasulo ==== */
const prog = (text: string): TInstr[] => {
  const p = parseProgram(text);
  if ('error' in p) throw new Error(`parseProgram: ${p.error} on line ${p.line}`);
  return p.instrs;
};
const tim = (r: TResult, commit = false) => r.timing.map((t) => [t.issue, t.comp, t.write, ...(commit ? [t.commit] : [])].join('/'));
const sim = (text: string, o: Partial<TOpts> = {}) => run(prog(text), { ...T_DEFAULTS, ...o });
const st = (r: TResult, c: number, name: string) => r.cycles[c].stations.find((s) => s.name === name) as NonNullable<TResult['cycles'][0]['stations'][0]>;
const ld = (r: TResult, c: number, name: string) => r.cycles[c].loads.find((s) => s.name === name) as NonNullable<TResult['cycles'][0]['loads'][0]>;
const status = (r: TResult, c: number) => Object.fromEntries(Object.entries(r.cycles[c].status).sort(([a], [b]) => Number(a.slice(1)) - Number(b.slice(1))));
{
  const L = T_PRESETS['l37-37'].listing;
  const r = sim(L);
  eq('tomasulo l37-37 timing', tim(r), ['1/3/4', '2/4/5', '3/15/16', '4/7/8', '5/56/57', '6/10/11']);
  eq('tomasulo l37-37 stations', r.timing.map((t) => t.station), ['Load1', 'Load2', 'Mult1', 'Add1', 'Mult2', 'Add2']);
  eq('tomasulo l37-37 last cycle', r.last, 57);
  eq('tomasulo cycle 0 empty', [r.cycles[0].stations.every((s) => !s.busy), r.cycles[0].loads.every((s) => !s.busy), r.cycles[0].status], [true, true, {}]);
  eq('tomasulo cycle 1 (L37-38)', [ld(r, 1, 'Load1').busy, ld(r, 1, 'Load1').addr, status(r, 1)], [true, '34+R2', { F6: 'Load1' }]);

  const m3 = st(r, 3, 'Mult1');
  eq('tomasulo cycle 3 Mult1 (L37-40)', [m3.busy, m3.op, m3.vj, m3.vk, m3.qj, m3.qk], [true, 'MULTD', null, 'R(F4)', 'Load2', null]);
  eq('tomasulo cycle 3 status', status(r, 3), { F0: 'Mult1', F2: 'Load2', F6: 'Load1' });

  const a4 = st(r, 4, 'Add1');
  eq('tomasulo cycle 4 Load1 free (L37-41)', ld(r, 4, 'Load1').busy, false);
  eq('tomasulo cycle 4 Add1', [a4.busy, a4.op, a4.vj, a4.qk], [true, 'SUBD', 'M(A1)', 'Load2']);
  eq('tomasulo cycle 4 status', status(r, 4), { F0: 'Mult1', F2: 'Load2', F8: 'Add1' });
  eq('tomasulo cycle 4 F6 holds M(A1)', r.cycles[4].values.F6, 'M(A1)');

  const a5 = st(r, 5, 'Add1');
  const m5 = st(r, 5, 'Mult1');
  const d5 = st(r, 5, 'Mult2');
  eq('tomasulo cycle 5 Add1 (L37-42)', [a5.time, a5.vj, a5.vk], [2, 'M(A1)', 'M(A2)']);
  eq('tomasulo cycle 5 Mult1', [m5.time, m5.vj, m5.vk], [10, 'M(A2)', 'R(F4)']);
  eq('tomasulo cycle 5 Mult2', [d5.busy, d5.op, d5.vk, d5.qj], [true, 'DIVD', 'M(A1)', 'Mult1']);
  eq('tomasulo cycle 5 status', status(r, 5), { F0: 'Mult1', F8: 'Add1', F10: 'Mult2' });

  const a6 = st(r, 6, 'Add2');
  eq('tomasulo cycle 6 (L37-43)', [st(r, 6, 'Add1').time, a6.busy, a6.op, a6.vk, a6.qj, st(r, 6, 'Mult1').time, r.cycles[6].status.F6], [1, true, 'ADDD', 'M(A2)', 'Add1', 9, 'Add2']);
  eq('tomasulo cycle 7 (L37-44)', [st(r, 7, 'Add1').time, st(r, 7, 'Mult1').time], [0, 8]);
  eq('tomasulo cycle 8 (L37-45)', [st(r, 8, 'Add1').busy, st(r, 8, 'Add2').time, st(r, 8, 'Mult1').time, r.cycles[8].status.F8 ?? 'clear'], [false, 2, 7, 'clear']);
  eq('tomasulo cycle 10 (L37-47)', [st(r, 10, 'Add2').time, st(r, 10, 'Mult1').time], [0, 5]);
  eq('tomasulo cycle 11 (L37-48)', [st(r, 11, 'Add2').busy, st(r, 11, 'Mult1').time, r.cycles[11].status.F6 ?? 'clear'], [false, 4, 'clear']);
  eq('tomasulo cycle 16 (L37-53)', [st(r, 16, 'Mult1').busy, st(r, 16, 'Mult2').time, r.cycles[16].status.F0 ?? 'clear'], [false, 40, 'clear']);
  eq('tomasulo cycle 56 (L37-56)', st(r, 56, 'Mult2').time, 0);
  eq('tomasulo cycle 57 (L37-57)', [r.cycles[57].stations.every((s) => !s.busy), r.cycles[57].loads.every((s) => !s.busy), r.cycles[57].status], [true, true, {}]);

  eq('tomasulo load=1 add=3 mul=6 div=12', tim(sim(L, { load: 1, add: 3, mul: 6, div: 12 })), ['1/2/3', '2/3/4', '3/10/11', '4/7/8', '5/23/24', '6/11/12']);
  eq('tomasulo addrs=1', tim(sim(L, { addrs: 1 })), ['1/3/4', '2/4/5', '3/15/16', '4/7/8', '5/56/57', '9/11/12']);

  const three = sim('MULTD F0,F2,F4\nMULTD F6,F2,F4\nMULTD F8,F2,F4');
  eq('tomasulo three MULTD', [tim(three), three.timing.map((t) => t.station)], [['1/11/12', '2/12/13', '13/23/24'], ['Mult1', 'Mult2', 'Mult1']]);

  const bus = sim('ADDD F0,F2,F4\nLD F6,0(R1)\nSUBD F8,F0,F6', { load: 1 });
  eq('tomasulo one bus, older first', tim(bus), ['1/3/4', '2/3/5', '3/7/8']);
  eq('tomasulo bus wait listed', bus.busWaits, [1]);

  eq('tomasulo @n latencies', tim(sim('LD F0,0(R1) @8\nMULTD F4,F0,F2\nLD F6,8(R1) @1', { mul: 4 })), ['1/9/10', '2/14/15', '3/4/5']);

  const rr = sim(L, { rob: true });
  eq('tomasulo l37-37 rob timing unchanged', tim(rr), ['1/3/4', '2/4/5', '3/15/16', '4/7/8', '5/56/57', '6/10/11']);
  eq('tomasulo l37-37 rob commits', rr.timing.map((t) => t.commit), [5, 6, 17, 18, 58, 59]);

  const P = T_PRESETS['l42-10'];
  const q = sim(P.listing, { rob: P.rob });
  eq('tomasulo l42-10 rob entries', q.cycles[q.last].rob?.map((e) => [e.entry, e.dest]), [
    [1, 'F0'],
    [2, 'F10'],
    [3, 'F2'],
    [4, null],
    [5, 'F4'],
    [6, 'F0'],
    [7, '0(R3)'],
  ]);
  // Tags at issue (L42-12 to L42-15): ROB2 waits for ROB1, ROB3 for ROB2, ROB4 for ROB3, ROB6 and ROB7 for ROB5.
  const s6 = q.cycles[6];
  const add2 = s6.stations.find((s) => s.instr === 1);
  const div3 = s6.stations.find((s) => s.instr === 2);
  const add6 = s6.stations.find((s) => s.instr === 5);
  const sd7 = q.cycles[7].stores.find((s) => s.instr === 6);
  eq('tomasulo l42-10 tags at cycle 2 to 7', [
    q.cycles[2].stations.find((s) => s.instr === 1)?.qk,
    q.cycles[3].stations.find((s) => s.instr === 2)?.qj,
    q.cycles[6].stations.find((s) => s.instr === 5)?.qj,
    q.cycles[7].stores.find((s) => s.instr === 6)?.qk,
  ], ['ROB1', 'ROB2', 'ROB5', 'ROB5']);
  eq('tomasulo l42-10 ROB2 station (L42-12: ADDD R(F4),ROB1)', [q.cycles[2].stations.find((s) => s.instr === 1)?.vj, q.cycles[2].stations.find((s) => s.instr === 1)?.dest], ['R(F4)', 'ROB2']);
  eq('tomasulo l42-10 operands in cycles 6 and 7', [add2?.vk, div3?.qj, add6?.vj ?? add6?.qj, sd7?.vk ?? sd7?.qk], ['M(A1)', 'ROB2', 'ROB5', 'ROB5']);
  eq('tomasulo l42-10 branch waits for ROB3', q.cycles[4].rob?.[3].text, 'BNEZ F2,Exit');
  eq('tomasulo l42-10 timing', tim(q, true), ['1/3/4/5', '2/6/7/8', '3/47/48/49', '4/49/50/51', '5/7/8/52', '6/10/11/53', '7/9/10/54']);
  eq('tomasulo l42-10 status at 4', status(q, 4), { F0: 'ROB1', F2: 'ROB3', F10: 'ROB2' });
  eq('tomasulo l42-10 F0 keeps ROB1 after its write, register set at commit', [status(q, 4).F0, q.cycles[4].values.F0 ?? 'none', q.cycles[5].values.F0], ['ROB1', 'none', 'M(A1)']);
  eq('tomasulo l42-10 status at 7', status(q, 7), { F0: 'ROB6', F2: 'ROB3', F4: 'ROB5', F10: 'ROB2' });

  const q20 = sim(P.listing.replace('LD F0,10(R2)', 'LD F0,10(R2) @20'), { rob: true });
  eq('tomasulo l42-10 with @20', tim(q20, true), ['1/21/22/23', '2/24/25/26', '3/65/66/67', '4/67/68/69', '5/7/8/70', '6/10/11/71', '7/9/10/72']);
  // L42-16: ROB5 (second load) and ROB7 (store) are done while ROB1 is not.
  const at10 = q20.cycles[10].rob ?? [];
  eq('tomasulo @20 cycle 10 ready flags (L42-16)', at10.map((e) => e.ready), [false, false, false, false, true, false, true]);

  eq('tomasulo branch needs rob', [needsRob(prog(P.listing)), needsRob(prog(L))], [true, false]);
  eq('parseProgram dotted names', prog('L.D F6,34(R2)\nMUL.D F0,F2,F4\nS.D 0(R3),F4').map((i) => [i.op, i.kind, i.dst, i.src, i.addr]), [
    ['LD', 'load', 'F6', [], '34+R2'],
    ['MULTD', 'mul', 'F0', ['F2', 'F4'], null],
    ['SD', 'store', null, ['F4'], '0+R3'],
  ]);
  eq('parseProgram @n', prog('LD F0,0(R1) @8')[0].latency, 8);
  eq('parseProgram unknown op', parseProgram('LD F0,0(R1)\nFOO F2'), { error: 'op', line: 2 });
  eq('parseProgram bad @', parseProgram('LD F0,0(R1) @0'), { error: 'at', line: 1 });
  eq('parseProgram empty', parseProgram(''), { error: 'empty', line: 0 });
  eq('registersOf l37-37', registersOf(prog(L)), ['F0', 'F2', 'F4', 'F6', 'F8', 'F10']);
}

/* ==== keys match the presets ==== */
{
  const presetsOf = (spec: string) => spec.replace(/^oneOf:/, '').split('|');
  eq('keys: loop presets', presetsOf(KEYS['loop-stalls'].preset), Object.keys(LOOP_PRESETS));
  eq('keys: tomasulo presets', presetsOf(KEYS.tomasulo.preset), Object.keys(T_PRESETS));
  eq('keys: loop key names', Object.keys(KEYS['loop-stalls']), ['preset', 'fpfp', 'fpstore', 'loadfp', 'loadstore', 'intbr', 'copies']);
  eq('keys: tomasulo key names', Object.keys(KEYS.tomasulo), ['preset', 'load', 'add', 'mul', 'div', 'addrs', 'mulrs', 'rob', 'step']);
  eq('keys: table defaults', LOOP_DEFAULT_TABLE, { fpfp: 3, fpstore: 2, loadfp: 1, loadstore: 0, intbr: 1 });
  eq('keys: tomasulo defaults', [T_DEFAULTS.load, T_DEFAULTS.add, T_DEFAULTS.mul, T_DEFAULTS.div, T_DEFAULTS.addrs, T_DEFAULTS.mulrs], [2, 2, 10, 40, 3, 2]);
}

console.log(`ilp widgets: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
