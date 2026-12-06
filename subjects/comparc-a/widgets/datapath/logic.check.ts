// Self-check of the datapath pack logic: every check case of
// /tmp/comparc-widgets/PROPOSAL.md for datapath-timing (2.8),
// multicycle-stepper (2.9), pipeline-diagram (2.10), twos-adder (2.6) and
// mul-div-stepper (2.7), plus each preset's expected output. publish.ts runs
// every *.check.ts of a pack folder. Run alone with: node <pack>/logic.check.ts
import {
  ADDER_PRESETS,
  MC_MNEMONICS,
  MC_PRESETS,
  MULDIV_PRESETS,
  PIPE_PRESETS,
  TIMING_PRESETS,
  addBits,
  classOf,
  classTimes,
  divideSteps,
  fixedClock,
  fmt,
  multicycle,
  multicycleSchedule,
  multiplySteps,
  parseListing,
  parseNumList,
  parseSeq,
  pipelineClock,
  pipelineSchedule,
  stageAt,
  stateRtl,
  stateSignals,
  variableAverage,
} from './logic.ts';
import type { PipeInstr, PipeOpts, PipeResult, PipeRow } from './logic.ts';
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

/* ==== datapath-timing ==== */
{
  const fp = classTimes({ mem: 2, alu: 2, reg: 1, fpadd: 8, fpmul: 16 });
  const t = fp.map((c) => c.time);
  eq('timing: class times with FP', t, [8, 7, 6, 5, 2, 12, 20]);
  eq('timing: class order', fp.map((c) => c.name), ['load', 'store', 'rtype', 'branch', 'jump', 'fpadd', 'fpmul']);
  eq('timing: fixed clock with FP', fixedClock(t), 20);
  const avg = variableAverage(t, [31, 21, 27, 5, 2, 7, 7]) as number;
  eq('timing: variable average L13-29 (8.10, not the slide 7.0)', fmt(avg), '8.1');
  eq('timing: ratio L13-29 (2.47, not the slide 2.9)', fmt(20 / avg), '2.4691');
  eq('timing: ratio to 2 decimals', (20 / avg).toFixed(2), '2.47');
  const int = classTimes({ mem: 2, alu: 2, reg: 1 });
  eq('timing: integer class times', int.map((c) => c.time), [8, 7, 6, 5, 2]);
  eq('timing: integer fixed clock', fixedClock(int.map((c) => c.time)), 8);
  eq('timing: pipeline clock', pipelineClock({ mem: 2, alu: 2, reg: 1 }), 2);
  const m1 = multicycle({ mem: 2, alu: 2, reg: 1 }, [23, 13, 43, 19, 2]);
  eq('timing: multicycle L21-47', m1 && [m1.clock, fmt(m1.cpi), fmt(m1.avg)], [2, '4.02', '8.04']);
  const m2 = multicycle({ mem: 2, alu: 2, reg: 1 }, [22, 11, 49, 16, 2]);
  eq('timing: multicycle with the L16-12 mix', m2 && [fmt(m2.cpi), fmt(m2.avg)], ['4.04', '8.08']);
  eq('timing: variable average L21-47', fmt(variableAverage([8, 7, 6, 5, 2], [23, 13, 43, 19, 2]) as number), '6.32');
  eq('timing: mix of the wrong length', variableAverage([8, 7, 6, 5, 2], [1, 2, 3]), null);
  eq('timing: multicycle null with FP classes', multicycle({ mem: 2, alu: 2, reg: 1, fpadd: 8 }, [1, 1, 1, 1, 1]), null);
  eq('timing: multicycle null without a mix', multicycle({ mem: 2, alu: 2, reg: 1 }, null), null);
  eq('timing: parse list', parseNumList('31, 21,27'), [31, 21, 27]);
  eq('timing: parse list malformed', parseNumList('1,x'), null);
  // presets reproduce their rows
  const p = (k: string) => TIMING_PRESETS[k];
  eq('timing: preset l13-28 keys', p('l13-28'), { mem: '2', alu: '2', reg: '1', fpadd: '8', fpmul: '16', mix: '31,21,27,5,2,7,7' });
  eq('timing: preset l18-4 single cycle and pipeline', [fixedClock(classTimes({ mem: 2, alu: 2, reg: 1 }).map((c) => c.time)), pipelineClock({ mem: 2, alu: 2, reg: 1 })], [8, 2]);
  eq('timing: preset l21-47 keys', p('l21-47'), { mem: '2', alu: '2', reg: '1', mix: '23,13,43,19,2' });
}

/* ==== multicycle-stepper ==== */
{
  const rows = multicycleSchedule(['lw', 'lw', 'beq', 'add', 'sw']);
  eq('mc: L16-11 total cycles', rows.length, 21);
  eq('mc: row 8', [rows[7].index, rows[7].mnemonic, rows[7].step, rows[7].state], [2, 'lw', 3, 2]);
  eq('mc: rows 14 to 17 add', rows.slice(13, 17).map((r) => [r.mnemonic, r.state]), [['add', 0], ['add', 1], ['add', 6], ['add', 7]]);
  eq('mc: state 6 in cycle 16', rows.find((r) => r.mnemonic === 'add' && r.state === 6)?.cycle, 16);
  eq('mc: rows 18 to 21 sw', rows.slice(17, 21).map((r) => [r.mnemonic, r.state]), [['sw', 0], ['sw', 1], ['sw', 2], ['sw', 5]]);
  eq('mc: rows 11 to 13 beq', rows.slice(10, 13).map((r) => [r.mnemonic, r.state]), [['beq', 0], ['beq', 1], ['beq', 8]]);
  eq('mc: CPI of L16-11', fmt(rows.length / 5), '4.2');
  eq('mc: j states', multicycleSchedule(['j']).map((r) => r.state), [0, 1, 9]);
  eq('mc: lw states', multicycleSchedule(['lw']).map((r) => r.state), [0, 1, 2, 3, 4]);
  eq('mc: signals of state 3', stateSignals(3), ['MemRead', 'IorD = 1']);
  eq('mc: signals of state 8', stateSignals(8), ['ALUSrcA = 1', 'ALUSrcB = 00', 'ALUOp = 01', 'PCWriteCond', 'PCSource = 01']);
  eq('mc: signals of state 0', stateSignals(0), ['MemRead', 'ALUSrcA = 0', 'IorD = 0', 'IRWrite', 'ALUSrcB = 01', 'ALUOp = 00', 'PCWrite', 'PCSource = 00']);
  eq('mc: rtl of state 1 uses IR[20-16]', stateRtl(1)[1], 'B = Reg[IR[20-16]]');
  eq('mc: classOf slt and addi', [classOf('slt'), classOf('addi')], ['r', null]);
  eq('mc: parseSeq', parseSeq('lw, LW,addi ,beq'), { seq: ['lw', 'lw', 'beq'], bad: ['addi'] });
  eq('mc: preset l16-11', MC_PRESETS['l16-11'].seq, 'lw,lw,beq,add,sw');
  eq('mc: every mnemonic has a class', MC_MNEMONICS.every((m) => classOf(m) !== null), true);
}

/* ==== pipeline-diagram ==== */
const DEF: PipeOpts = { forward: true, branch: 'id', taken: false };

function listingOf(text: string): PipeInstr[] {
  const r = parseListing(text);
  if ('error' in r) throw new Error(`parse failed: ${JSON.stringify(r)}`);
  return r.instrs;
}

/** Options of a preset with overrides, as the widget builds them. */
function presetRun(name: string, over: Partial<PipeOpts> = {}): PipeResult {
  const p = PIPE_PRESETS[name];
  const k = p.keys || {};
  const o: PipeOpts = {
    forward: k.forward ? k.forward === '1' : DEF.forward,
    branch: (k.branch as 'id' | 'mem') || DEF.branch,
    taken: k.taken ? k.taken === '1' : DEF.taken,
    ...over,
  };
  return pipelineSchedule(listingOf(p.listing), o);
}

function run(text: string, over: Partial<PipeOpts> = {}): PipeResult {
  return pipelineSchedule(listingOf(text), { ...DEF, ...over });
}

/** "IF/ID/EX/MEM/WB" with "a to b" for a repeated stage; a flushed row is "IF n flushed". */
function cyc(r: PipeRow): string {
  const span = (a: number, b: number) => (a === b ? `${a}` : `${a} to ${b}`);
  if (r.flushed) return `IF ${span(r.ifFirst, r.ifLast)} flushed`;
  return `${span(r.ifFirst, r.ifLast)}/${span(r.idFirst as number, r.idLast as number)}/${r.EX}/${r.MEM}/${r.WB}`;
}
const fw = (r: PipeRow) => [r.forwardA, r.forwardB];
const byOp = (res: PipeResult, op: string, nth = 0) => res.rows.filter((r) => r.text.startsWith(`${op} `) || r.text === op)[nth];
const stageNames = (res: PipeResult, c: number) => {
  const s = stageAt(res.rows, c);
  const nm = (v: number | 'bubble' | null) => (v === null ? null : v === 'bubble' ? 'bubble' : res.rows[v].text.split(' ')[0]);
  return { IF: nm(s.IF), ID: nm(s.ID), EX: nm(s.EX), MEM: nm(s.MEM), WB: nm(s.WB) };
};

{
  // l18-42
  const r = presetRun('l18-42');
  eq('pipe l18-42: rows', r.rows.map(cyc), ['1/2/3/4/5', '2/3/4/5/6', '3/4/5/6/7', '4/5/6/7/8']);
  eq('pipe l18-42: total', r.totalCycles, 8);
  eq('pipe l18-42: no hazard', [r.stallCycles, r.deps.length], [0, 0]);
  eq('pipe l18-42: cc 5', stageNames(r, 5), { IF: null, ID: 'sub', EX: 'add', MEM: 'sw', WB: 'lw' });
}
{
  const f1 = presetRun('l18-12');
  eq('pipe l18-12 forward 1: sub', [cyc(f1.rows[1]), f1.rows[1].forwardA], ['2/3/4/5/6', '10']);
  eq('pipe l18-12 forward 1: total', [f1.stallCycles, f1.totalCycles], [0, 6]);
  const f0 = presetRun('l18-12', { forward: false });
  eq('pipe l18-12 forward 0: sub', cyc(f0.rows[1]), '2/3 to 5/6/7/8');
  eq('pipe l18-12 forward 0: stalls, total', [f0.stallCycles, f0.totalCycles], [2, 8]);
}
{
  const f1 = presetRun('l18-13');
  eq('pipe l18-13 forward 1: sub', [cyc(f1.rows[1]), f1.rows[1].forwardA, f1.stallCycles, f1.totalCycles], ['2/3 to 4/5/6/7', '01', 1, 7]);
  const f0 = presetRun('l18-13', { forward: false });
  eq('pipe l18-13 forward 0', [f0.stallCycles, f0.totalCycles], [2, 8]);
}
{
  const a = presetRun('l18-15a');
  eq('pipe l18-15a: third row', [cyc(a.rows[2]), a.rows[2].forwardB], ['3/4 to 5/6/7/8', '01']);
  eq('pipe l18-15a: fourth row', cyc(a.rows[3]), '4 to 5/6/7/8/9');
  eq('pipe l18-15a: stalls, total', [a.stallCycles, a.totalCycles], [1, 9]);
  const b = presetRun('l18-15b');
  eq('pipe l18-15b: no stall, forwardB', [b.stallCycles, b.rows[2].forwardB, b.rows[3].forwardB, b.totalCycles], [0, '01', '01', 8]);
}
{
  const t1 = presetRun('l18-10');
  eq('pipe l18-10 taken: rows', t1.rows.map(cyc), ['1/2/3/4/5', '2/3/4/5/6', 'IF 3 flushed', '4/5/6/7/8']);
  eq('pipe l18-10 taken: flushed, total', [t1.flushedCount, t1.totalCycles], [1, 8]);
  const t0 = presetRun('l18-10', { taken: false });
  eq('pipe l18-10 not taken: nothing flushed', [t0.flushedCount, t0.rows.length], [0, 4]);
}
{
  const f1 = presetRun('l21-4');
  const and = byOp(f1, 'and');
  const or = byOp(f1, 'or');
  const add = byOp(f1, 'add');
  const sw = byOp(f1, 'sw');
  eq('pipe l21-4 forward 1: and', [and.forwardA, and.hazards], ['10', ['1a']]);
  eq('pipe l21-4 forward 1: or', [or.forwardB, or.hazards], ['01', ['2b']]);
  eq('pipe l21-4 forward 1: add, sw read the register file', [fw(add), fw(sw)], [['00', '00'], ['00', '00']]);
  eq('pipe l21-4 forward 1: total', [f1.stallCycles, f1.totalCycles], [0, 9]);
  const f0 = presetRun('l21-4', { forward: false });
  eq('pipe l21-4 forward 0: rows', f0.rows.slice(1).map(cyc), ['2/3 to 5/6/7/8', '3 to 5/6/7/8/9', '6/7/8/9/10', '7/8/9/10/11']);
  eq('pipe l21-4 forward 0: stalls, total', [f0.stallCycles, f0.totalCycles], [2, 11]);
}
{
  const r = presetRun('l21-15');
  eq('pipe l21-15: and A', byOp(r, 'and').forwardA, '10');
  eq('pipe l21-15: or A, B', fw(byOp(r, 'or')), ['10', '01']);
  eq('pipe l21-15: add A, B', fw(byOp(r, 'add')), ['10', '00']);
  eq('pipe l21-15: total', r.totalCycles, 8);
}
{
  const r = presetRun('l21-20');
  eq('pipe l21-20: and', [cyc(byOp(r, 'and')), byOp(r, 'and').forwardA], ['2/3 to 4/5/6/7', '01']);
  eq('pipe l21-20: or', [cyc(byOp(r, 'or')), fw(byOp(r, 'or'))], ['3 to 4/5/6/7/8', ['00', '00']]);
  eq('pipe l21-20: add', [cyc(byOp(r, 'add')), byOp(r, 'add').forwardA], ['5/6/7/8/9', '01']);
  eq('pipe l21-20: slt', cyc(byOp(r, 'slt')), '6/7/8/9/10');
  eq('pipe l21-20: stalls, total', [r.stallCycles, r.totalCycles], [1, 10]);
}
{
  const r = presetRun('l21-28');
  eq('pipe l21-28: or', fw(byOp(r, 'or')), ['10', '00']);
  eq('pipe l21-28: add', fw(byOp(r, 'add')), ['10', '00']);
  eq('pipe l21-28: stalls, total', [r.stallCycles, r.totalCycles], [1, 10]);
  eq('pipe l21-28: cc 4', stageNames(r, 4), { IF: 'or', ID: 'and', EX: 'bubble', MEM: 'lw', WB: null });
}
{
  const t1 = presetRun('l21-37');
  eq('pipe l21-37 mem taken: rows', t1.rows.map(cyc), ['1/2/3/4/5', 'IF 2 flushed', 'IF 3 flushed', 'IF 4 flushed', '5/6/7/8/9']);
  eq('pipe l21-37 mem taken: flushed, total', [t1.flushedCount, t1.totalCycles], [3, 9]);
  const t0 = presetRun('l21-37', { taken: false });
  eq('pipe l21-37 not taken', [t0.flushedCount, cyc(byOp(t0, 'lw')), t0.totalCycles], [0, '5/6/7/8/9', 9]);
}
{
  const r = presetRun('l21-41');
  eq('pipe l21-41 id taken: beq ID 3', byOp(r, 'beq').idLast, 3);
  eq('pipe l21-41 id taken: and flushed', cyc(byOp(r, 'and')), 'IF 3 flushed');
  eq('pipe l21-41 id taken: lw', cyc(byOp(r, 'lw')), '4/5/6/7/8');
  eq('pipe l21-41 id taken: flushed, total', [r.flushedCount, r.totalCycles], [1, 8]);
}
{
  const a = presetRun('l21-44');
  eq('pipe l21-44: beq', [cyc(byOp(a, 'beq')), byOp(a, 'beq').stalls], ['4/5/6/7/8', 0]);
  const b = presetRun('l21-45');
  eq('pipe l21-45: beq', [cyc(byOp(b, 'beq')), byOp(b, 'beq').stalls], ['3/4 to 5/6/7/8', 1]);
  const c = presetRun('l21-46');
  eq('pipe l21-46: beq', [cyc(byOp(c, 'beq')), byOp(c, 'beq').stalls], ['2/3 to 5/6/7/8', 2]);
  const d = presetRun('l21-46', { branch: 'mem' });
  eq('pipe l21-46 branch mem: beq', [cyc(byOp(d, 'beq')), byOp(d, 'beq').stalls, byOp(d, 'beq').forwardA], ['2/3 to 4/5/6/7', 1, '01']);
  eq('pipe: no forwarding values for a branch decided in ID', fw(byOp(c, 'beq')), [null, null]);
  const t = presetRun('l21-46', { taken: true });
  eq('pipe: taken branch with its target outside the listing', [t.targetOutside, t.totalCycles], [true, 8]);
}
{
  const id = run('add $1,$2,$3\nbeq $1,$4,L', { branch: 'id' });
  eq('pipe: ALU then beq, branch id', byOp(id, 'beq').stalls, 1);
  const mem = run('add $1,$2,$3\nbeq $1,$4,L', { branch: 'mem' });
  eq('pipe: ALU then beq, branch mem', [byOp(mem, 'beq').stalls, byOp(mem, 'beq').forwardA], [0, '10']);
  const chain = run('add $1,$1,$2\nadd $1,$1,$3\nadd $1,$1,$4');
  eq('pipe: L21-13 chain', [chain.rows[1].forwardA, chain.rows[2].forwardA, chain.stallCycles, chain.totalCycles], ['10', '10', 0, 7]);
  const zero = run('add $0,$1,$2\nadd $3,$0,$4');
  eq('pipe: a write to $0 is no dependence', [zero.rows[1].forwardA, zero.deps.length], ['00', 0]);
  const ls = run('lw $2,0($1)\nsw $2,4($1)');
  eq('pipe: lw then sw of the same register', [ls.stallCycles, ls.rows[1].forwardB], [1, '01']);
  eq('pipe: unknown line', parseListing('add $1,$2,$3\nmul $1,$2,$3'), { error: 'op', line: 2 });
  eq('pipe: bad register', parseListing('add $1,$2,$x9'), { error: 'reg', line: 1 });
  eq('pipe: bad operands', parseListing('lw $1,$2'), { error: 'operands', line: 1 });
  eq('pipe: backward branch', parseListing('L: add $1,$2,$3\nbeq $1,$2,L'), { error: 'backward', line: 2 });
  eq('pipe: empty listing', parseListing('  \n# only a comment'), { error: 'empty', line: 1 });
  const names = listingOf('add $t0,$s1,$zero\nlw $ra,-4($sp)');
  eq('pipe: register names', [names[0].dst, names[0].src.map((s) => s.reg), names[1].dst, names[1].src[0].reg], [8, [17, 0], 31, 29]);
  eq('pipe: forward off gives no forwarding values', fw(run('add $1,$2,$3\nsub $4,$1,$5', { forward: false }).rows[1]), [null, null]);
  eq('pipe: every preset parses', Object.values(PIPE_PRESETS).every((p) => 'instrs' in parseListing(p.listing)), true);
}

/* ==== twos-adder ==== */
{
  const pick = (name: string) => {
    const p = ADDER_PRESETS[name];
    const r = addBits(p.a, p.b, p.op as 'add' | 'sub');
    if ('error' in r) throw new Error(name);
    return r;
  };
  const a = pick('l7-9a');
  eq('adder l7-9a', [a.result, a.carryOut, a.overflow, a.unsigned[2]], ['0110', 0, 0, 6]);
  const b = pick('l7-9b');
  eq('adder l7-9b', [b.result, b.carryOut, b.carryIntoMsb, b.overflow, b.signed], ['1011', 0, 1, 1, [6, 5, -5]]);
  const c = pick('l7-9c');
  eq('adder l7-9c', [c.result, c.carryOut, c.carryIntoMsb, c.overflow, c.signed], ['0010', 1, 1, 0, [-5, 7, 2]]);
  const d = pick('l7-9d');
  eq('adder l7-9d', [d.result, d.carryOut, d.carryIntoMsb, d.overflow, d.signed], ['0011', 1, 0, 1, [-7, -6, 3]]);
  const e = pick('l7-9e');
  eq('adder l7-9e', [e.result, e.carryOut, e.carryIntoMsb, e.overflow, e.signed], ['1101', 1, 1, 0, [-1, -2, -3]]);
  const f = pick('l10-9a');
  eq('adder l10-9a', [f.bUsed, f.carries[0], f.result, f.signed[2], f.overflow, f.setBit], ['1001', 1, '1111', -1, 0, 1]);
  const g = pick('l10-9b');
  eq('adder l10-9b', [g.bUsed, g.carries[0], g.result, g.carryOut, g.carryIntoMsb, g.overflow, g.setBit], ['1001', 1, '0011', 1, 0, 1, 1]);
  const x = addBits('0110', '0101', 'add');
  eq('adder carries of 0110 + 0101', 'error' in x ? x : x.carries, [0, 0, 0, 1, 0]);
  const y = addBits('0111', '0111', 'sub');
  eq('adder 0111 - 0111', 'error' in y ? y : [y.bUsed, y.result, y.zero, y.carryOut, y.overflow, y.setBit], ['1000', '0000', 1, 1, 0, 0]);
  const z = addBits('0101', '0110', 'sub');
  eq('adder signed of 0101 - 0110', 'error' in z ? z : z.signed, [5, 6, -1]);
  const u = addBits('1001', '1010', 'add');
  eq('adder unsigned of 1001 + 1010', 'error' in u ? u : u.unsigned, [9, 10, 3]);
  eq('adder different lengths', addBits('01', '0110', 'add'), { error: 'length' });
  eq('adder not bits', addBits('0120', '0110', 'add'), { error: 'bits' });
  eq('adder too wide', addBits('0'.repeat(17), '0'.repeat(17), 'add'), { error: 'width' });
}

/* ==== mul-div-stepper ==== */
{
  const m = multiplySteps(8, 9, 4);
  if ('error' in m) throw new Error('mul');
  eq('mul 8 x 9 products', m.rows.map((r) => r.product), ['00001001', '01000100', '00100010', '00010001', '01001000']);
  eq('mul 8 x 9 added', m.rows.slice(1).map((r) => r.added), [true, false, false, true]);
  eq('mul 8 x 9 result', m.result, 72);
  const m2 = multiplySteps(15, 15, 4);
  eq('mul 15 x 15', 'error' in m2 ? m2 : [m2.rows.map((r) => r.product), m2.result], [['00001111', '01111111', '10110111', '11010011', '11100001'], 225]);
  const m3 = multiplySteps(2, 3, 4);
  eq('mul 2 x 3', 'error' in m3 ? m3 : [m3.rows.map((r) => r.product), m3.result], [['00000011', '00010001', '00011000', '00001100', '00000110'], 6]);
  const d = divideSteps(74, 8, 4);
  if ('error' in d) throw new Error('div');
  eq('div 74 / 8 quotient', d.rows.map((r) => r.quotient), ['0000', '0001', '0010', '0100', '1001']);
  eq('div 74 / 8 remainder', d.rows.map((r) => r.remainder), ['01001010', '00001010', '00001010', '00001010', '00000010']);
  eq('div 74 / 8 divisor', d.rows.map((r) => r.divisor), ['01000000', '00100000', '00010000', '00001000', '00000100']);
  eq('div 74 / 8 start', d.start, { remainder: '01001010', quotient: '0000', divisor: '10000000' });
  eq('div 74 / 8 restored', d.rows.map((r) => r.restored), [true, false, true, true, false]);
  eq('div 74 / 8 result', [d.quotient, d.remainder], [9, 2]);
  const d2 = divideSteps(7, 2, 4);
  eq(
    'div 7 / 2',
    'error' in d2 ? d2 : [d2.rows.map((r) => r.quotient), d2.rows.map((r) => r.remainder), d2.quotient, d2.remainder],
    [['0000', '0000', '0000', '0001', '0011'], ['00000111', '00000111', '00000111', '00000011', '00000001'], 3, 1],
  );
  eq('div by 0', divideSteps(7, 0, 4), { error: 'divZero' });
  eq('div 200 / 8 does not fit', divideSteps(200, 8, 4), { error: 'quotientRange' });
  eq('mul 16 x 1 does not fit', multiplySteps(16, 1, 4), { error: 'mulRange' });
  eq('mul-div presets', [MULDIV_PRESETS['l7-11'], MULDIV_PRESETS['l7-14']], [
    { op: 'mul', a: '8', b: '9', bits: '4' },
    { op: 'div', a: '74', b: '8', bits: '4' },
  ]);
}

/* ==== keys match the presets ==== */
{
  const presetsOf = (spec: string) => spec.replace(/^oneOf:/, '').split('|');
  eq('keys: timing presets', presetsOf(KEYS['datapath-timing'].preset), Object.keys(TIMING_PRESETS));
  eq('keys: multicycle presets', presetsOf(KEYS['multicycle-stepper'].preset), Object.keys(MC_PRESETS));
  eq('keys: pipeline presets', [...presetsOf(KEYS['pipeline-diagram'].preset)].sort(), Object.keys(PIPE_PRESETS).sort());
  eq('keys: adder presets', presetsOf(KEYS['twos-adder'].preset), Object.keys(ADDER_PRESETS));
  eq('keys: mul-div presets', presetsOf(KEYS['mul-div-stepper'].preset), Object.keys(MULDIV_PRESETS));
  eq('keys: multicycle seq list', KEYS['multicycle-stepper'].seq, `listOf:${MC_MNEMONICS.join('|')}`);
  const mixRe = new RegExp(KEYS['datapath-timing'].mix.replace(/^regex:/, ''));
  eq('keys: timing mix regex', ['31,21,27,5,2,7,7', '23,13,43,19,2', '1,2,3,4', '1,2,3,4,5,6,7,8'].map((v) => mixRe.test(v)), [true, true, false, false]);
  const bitRe = new RegExp(KEYS['twos-adder'].a.replace(/^regex:/, ''));
  eq('keys: adder bits regex', ['0110', '1', '0'.repeat(17)].map((v) => bitRe.test(v)), [true, false, false]);
}

console.log(`datapath widgets: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
