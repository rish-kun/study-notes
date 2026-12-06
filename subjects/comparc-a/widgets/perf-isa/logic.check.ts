// Self-check of the perf-isa pack: every check case of PROPOSAL.md sections
// 2.1 to 2.5, and every preset against its expected output. publish.ts runs
// every *.check.ts of a pack folder. Run alone with: node <pack>/logic.check.ts
import {
  branchTarget,
  clockTarget,
  compare,
  decode,
  decodeSingle,
  encode,
  encodeDouble,
  encodeSingle,
  fmt,
  fmtSig,
  groupBits,
  improvedTime,
  jumpTarget,
  limit,
  machineTime,
  multiplySteps,
  neededFactor,
  normalForm,
  parseList,
  parseMachine,
  parseTarget,
  parseTimes,
  regNumber,
  speedup,
  timePerInstr,
  toHex,
  weighted,
} from './logic.ts';
import type { Encoded } from './logic.ts';
import { AMDAHL_PRESETS, CPI_PRESETS, CPU_PRESETS, IEEE_PRESETS, MIPS_PRESETS, resolvePreset } from './presets.ts';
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
/** 12 significant digits, so float noise in the last bits does not count. */
const n12 = (x: number | null | undefined) => (x === null || x === undefined ? x : +x.toPrecision(12));
const d4 = (x: number | null | undefined) => (x === null || x === undefined ? x : x.toFixed(4));
const pick = (o: object, keys: string[]) => Object.fromEntries(keys.map((k) => [k, (o as Record<string, unknown>)[k]]));
const enc = (asm: string) => encode(asm) as Encoded;

/* cpu-time (2.1) */

eq('parseMachine 10e9:1.0:4GHz', parseMachine('10e9:1.0:4GHz'), { ic: 1e10, cpi: 1, cycleNs: 0.25 });
eq('parseMachine 2.0:10ns', parseMachine('2.0:10ns'), { ic: null, cpi: 2, cycleNs: 10 });
eq('parseMachine MHz', parseMachine('1:2:500MHz')?.cycleNs, 2);
eq('parseMachine ps', parseMachine('3:250ps')?.cycleNs, 0.25);
eq('parseMachine no unit', parseMachine('2.0:10'), null);
{
  const ta = machineTime(parseMachine('2.0:10ns')!);
  const tb = machineTime(parseMachine('1.2:20ns')!);
  eq('nsPerInstr L1-29', [n12(ta.nsPerInstr), n12(tb.nsPerInstr)], [20, 24]);
  const c = compare(ta.nsPerInstr, tb.nsPerInstr);
  eq('compare L1-29', [c.faster, n12(c.ratio)], ['a', 1.2]);
  eq('no ic gives no cycles or seconds', [ta.cycles, ta.seconds], [null, null]);
}
{
  const t = machineTime(parseMachine('10e9:1.0:4GHz')!);
  eq('machineTime 10e9:1.0:4GHz', [n12(t.cycles), n12(t.seconds), n12(t.mips)], [1e10, 2.5, 4000]);
  const u = machineTime(parseMachine('8e9:1.1:4GHz')!);
  eq('machineTime 8e9:1.1:4GHz', [n12(u.cycles), n12(u.seconds), d4(u.mips)], [8.8e9, 2.2, '3636.3636']);
}
eq('compare(2.5, 2.2)', [compare(2.5, 2.2).faster, d4(compare(2.5, 2.2).ratio)], ['b', '1.1364']);
eq('compare(10, 15)', [compare(10, 15).faster, n12(compare(10, 15).ratio)], ['a', 1.5]);
eq('compare same', compare(3, 3), { faster: 'same', ratio: 1 });
{
  const r = clockTarget(2e9, 10, 6, 1.2);
  eq('clockTarget', [n12(r.cyclesA), n12(r.cyclesB), n12(r.rateB)], [2e10, 2.4e10, 4e9]);
}
eq('parseTimes', parseTimes('10,15'), [10, 15]);
eq('parseTarget', parseTarget('2GHz:10:6:1.2'), { rateHz: 2e9, timeA: 10, timeB: 6, factor: 1.2 });
eq('parseTarget bad', parseTarget('2GHz:10:6'), null);
eq('fmt large', [fmt(2e10), fmt(2.4e10), fmt(8.8e9), fmt(1e10), fmt(4e9)], ['20e9', '24e9', '8.8e9', '10e9', '4e9']);
eq('fmt small', [fmt(3636.363636), fmt(1.18250000001), fmt(2)], ['3636.3636', '1.1825', '2']);
// presets
{
  const p = resolvePreset({ preset: 'l1-21' }, CPU_PRESETS, 'l1-29');
  const [x, y] = parseTimes(p.times)!;
  eq('preset l1-21', [compare(x, y).faster, n12(compare(x, y).ratio)], ['a', 1.5]);
  const t = parseTarget(resolvePreset({ preset: 'l1-24' }, CPU_PRESETS, 'l1-29').target)!;
  const r = clockTarget(t.rateHz, t.timeA, t.timeB, t.factor);
  eq('preset l1-24', [n12(r.cyclesA), n12(r.cyclesB), n12(r.rateB)], [20e9, 24e9, 4e9]);
  const d = resolvePreset({}, CPU_PRESETS, 'l1-29');
  eq('no keys is l1-29', d, { a: '2.0:10ns', b: '1.2:20ns' });
  const q = resolvePreset({ preset: 'l1-33' }, CPU_PRESETS, 'l1-29');
  const ta = machineTime(parseMachine(q.a)!);
  const tb = machineTime(parseMachine(q.b)!);
  const c = compare(ta.seconds!, tb.seconds!);
  eq('preset l1-33', [n12(ta.seconds), n12(tb.seconds), n12(ta.mips), fmt(tb.mips, 2), c.faster, d4(c.ratio)], [2.5, 2.2, 4000, '3636.36', 'b', '1.1364']);
  eq('key beside preset overrides', resolvePreset({ preset: 'l1-29', b: '1.0:20ns' }, CPU_PRESETS, 'l1-29'), { a: '2.0:10ns', b: '1.0:20ns' });
}

/* weighted-cpi (2.2) */

eq('weighted 1,2,3 / 2,1,2', weighted([1, 2, 3], [2, 1, 2]), { products: [2, 2, 6], cycles: 10, count: 5, avg: 2 });
eq('weighted 1,2,3 / 4,1,1', weighted([1, 2, 3], [4, 1, 1]), { products: [4, 2, 3], cycles: 9, count: 6, avg: 1.5 });
{
  const r = weighted([5, 4, 4, 3, 3], [22, 11, 49, 16, 2]);
  eq('weighted L16-12', [r.products, n12(r.cycles), r.count, n12(r.avg)], [[110, 44, 196, 48, 6], 404, 100, 4.04]);
  const m = weighted([5, 4, 3, 3, 4], [23, 13, 19, 2, 43]);
  eq('weighted L21-48 multi', [n12(m.cycles), n12(m.avg), n12(timePerInstr(4.02, 2))], [402, 4.02, 8.04]);
  const p = weighted([1.5, 1, 1.25, 2, 1], [23, 13, 19, 2, 43]);
  eq('weighted L21-48 pipe', [n12(p.cycles), n12(p.avg), n12(timePerInstr(p.avg!, 2))], [118.25, 1.1825, 2.365]);
  eq('slide rounding L21-48', [fmt(p.avg!, 2), fmt(timePerInstr(+p.avg!.toFixed(2), 2), 2)], ['1.18', '2.36']);
}
eq('weighted zero counts', weighted([1, 2], [0, 0]).avg, null);
eq('parseList bad', parseList('1,2,x'), null);
eq('parseList ok', parseList('1.5, 1,2'), [1.5, 1, 2]);
eq('parseList empty', parseList(''), null);
// "lists of different length: the widget shows an input error" is checked in the widget (WeightedCpi.tsx, lengthError); its rule:
{
  const lengthsMatch = (a: number[], b: number[]) => a.length === b.length;
  eq('lengths differ', lengthsMatch(parseList('1,2,3')!, parseList('2,1')!), false);
}
for (const [name, want] of [
  ['l1-31', [2, 1.5]],
  ['l16-12', [4.04, null]],
  ['l21-48-multi', [4.02, null]],
  ['l21-48-pipe', [1.1825, null]],
] as [string, (number | null)[]][]) {
  const p = resolvePreset({ preset: name }, CPI_PRESETS, 'l1-31');
  const a = weighted(parseList(p.cpi)!, parseList(p.mix)!);
  const b = p.mix2 ? weighted(parseList(p.cpi)!, parseList(p.mix2)!) : null;
  eq(`preset ${name}`, [n12(a.avg), b ? n12(b.avg) : null], want);
}
{
  const p = resolvePreset({ preset: 'l1-31' }, CPI_PRESETS, 'l1-31');
  const a = weighted(parseList(p.cpi)!, parseList(p.mix)!);
  const b = weighted(parseList(p.cpi)!, parseList(p.mix2)!);
  eq('l1-31: sequence 2 runs more instructions in fewer cycles', [a.count, a.cycles, b.count, b.cycles], [5, 10, 6, 9]);
  const m = resolvePreset({ preset: 'l21-48-multi' }, CPI_PRESETS, 'l1-31');
  eq('l21-48-multi time', n12(timePerInstr(weighted(parseList(m.cpi)!, parseList(m.mix)!).avg!, +m.cycle)), 8.04);
}

/* amdahl (2.3) */

eq('speedup(0.1, 2)', d4(speedup(0.1, 2)), '1.0526');
eq('speedup(0.8, 16)', n12(speedup(0.8, 16)), 4);
eq('neededFactor(0.8, 4)', n12(neededFactor(0.8, 4)), 16);
eq('neededFactor(0.8, 5)', neededFactor(0.8, 5), null);
eq('neededFactor(0.8, 6)', neededFactor(0.8, 6), null);
eq('limit(0.8)', n12(limit(0.8)), 5);
eq('limit(1)', limit(1), Infinity);
eq('improvedTime(100, 80, 16)', n12(improvedTime(100, 80, 16)), 25);
eq('speedup(0, 10)', speedup(0, 10), 1);
{
  const a = resolvePreset({}, AMDAHL_PRESETS, 'l1-44');
  eq('no keys is l1-44', d4(speedup(+a.f, +a.p)), '1.0526');
  const b = resolvePreset({ preset: 'l1-45-4x' }, AMDAHL_PRESETS, 'l1-44');
  const total = +b.total, part = +b.part, goal = +b.goal;
  const newTime = total / goal;
  const affected = newTime - (total - part);
  eq('preset l1-45-4x', [n12(newTime), total - part, n12(affected), n12(part / affected), n12(neededFactor(part / total, goal))], [25, 20, 5, 16, 16]);
  const c = resolvePreset({ preset: 'l1-45-5x' }, AMDAHL_PRESETS, 'l1-44');
  eq('preset l1-45-5x', [n12(+c.total / +c.goal), neededFactor(+c.part / +c.total, +c.goal), n12(limit(+c.part / +c.total))], [20, null, 5]);
}

/* mips-encoder (2.4) */

eq('regNumber', [regNumber('t0'), regNumber('s2'), regNumber('31'), regNumber('zero'), regNumber('ra'), regNumber('32'), regNumber('x1')], [8, 18, 31, 0, 31, null, null]);
const PRESET_WORDS: [string, string, string[]][] = [
  ['l4-14', '0x02324020', ['000000', '10001', '10010', '01000', '00000', '100000']],
  ['l4-15', '0x00622020', ['000000', '00011', '00010', '00100', '00000', '100000']],
  ['l4-16', '0x8E4803EA', ['100011', '10010', '01000', '0000001111101010']],
  ['l4-17', '0x8C450BB8', ['100011', '00010', '00101', '0000101110111000']],
  ['l4-18', '0xAC450BB8', ['101011', '00010', '00101', '0000101110111000']],
  ['l4-19', '0x11090019', ['000100', '01000', '01001', '0000000000011001']],
  ['l4-22', '0x1009000A', ['000100', '00000', '01001', '0000000000001010']],
  ['l4-23', '0x08000019', ['000010', '00000000000000000000011001']],
  ['l4-27', '0x23BD0004', ['001000', '11101', '11101', '0000000000000100']],
  ['l4-37-jalr', '0x0040F809', ['000000', '00010', '00000', '11111', '00000', '001001']],
  ['l4-37-jr', '0x00400008', ['000000', '00010', '00000', '00000', '00000', '001000']],
];
for (const [name, hex, groups] of PRESET_WORDS) {
  const asm = resolvePreset({ preset: name }, MIPS_PRESETS, 'l4-15').asm;
  const e = enc(asm);
  eq(`preset ${name} encode`, [toHex(e.word), groupBits(e.word, e.format), e.fields.map((f) => f.bits)], [hex, groups, groups]);
  const d = decode(parseInt(hex, 16)) as Encoded;
  eq(`preset ${name} decode`, [d.format, d.mnemonic, toHex(enc(d.asm).word), d.fields.map((f) => f.value)], [e.format, e.mnemonic, hex, e.fields.map((f) => f.value)]);
}
eq('no keys is l4-15', resolvePreset({}, MIPS_PRESETS, 'l4-15').asm, 'add,4,3,2');
eq('l4-19 byte distance', enc('beq,t0,t1,25').fields[3].value * 4, 100);
eq('l4-22 byte distance', enc('beq,0,9,10').fields[3].value * 4, 40);
eq('l4-23 address', jumpTarget(0, 25), 100);
eq('l4-15 text', [enc('add,4,3,2').text, (decode(0x8c450bb8) as Encoded).text], ['add $4, $3, $2', 'lw $5, 3000($2)']);
const MORE: [string, string][] = [
  ['jalr,31,2', '0x0040F809'],
  ['sll,t2,s0,2', '0x00105080'],
  ['srl,t3,s0,2', '0x00105882'],
  ['sll,0,0,0', '0x00000000'],
  ['slt,t0,s1,s2', '0x0232402A'],
  ['addi,29,29,-4', '0x23BDFFFC'],
  ['bne,s0,s1,-3', '0x1611FFFD'],
  ['lui,t0,43690', '0x3C08AAAA'],
  ['ori,t0,t0,43690', '0x3508AAAA'],
  ['jal,2500', '0x0C0009C4'],
  ['j,2500', '0x080009C4'],
];
for (const [asm, hex] of MORE) {
  const e = enc(asm);
  eq(`encode ${asm}`, toHex(e.word), hex);
  const d = decode(parseInt(hex, 16)) as Encoded;
  eq(`decode ${hex}`, [d.mnemonic, toHex(enc(d.asm).word), d.fields.map((f) => f.value)], [e.mnemonic, hex, e.fields.map((f) => f.value)]);
}
eq('decode negative immediate', (decode(0x23bdfffc) as Encoded).asm, 'addi,29,29,-4');
eq('decode jalr 31 written short', (decode(0x0040f809) as Encoded).asm, 'jalr,2');
eq('branchTarget(40, 7)', branchTarget(40, 7), 72);
eq('branchTarget negative', branchTarget(100, -3), 92);
eq('jumpTarget(0, 2500)', jumpTarget(0, 2500), 10000);
eq('jumpTarget(0, 25)', jumpTarget(0, 25), 100);
eq('jumpTarget keeps upper PC bits', toHex(jumpTarget(0x40000000, 25)), '0x40000064');
eq('encode add,4,3', 'error' in encode('add,4,3'), true);
eq('encode foo,1,2,3', 'error' in encode('foo,1,2,3'), true);
eq('encode add,4,3,32', 'error' in encode('add,4,3,32'), true);
eq('encode addi,1,2,70000', encode('addi,1,2,70000'), { error: 'range', detail: '70000|-32768|32767' });
eq('encode andi negative', 'error' in encode('andi,1,2,-1'), true);
eq('encode ori 65535', toHex(enc('ori,1,2,65535').word), '0x3441FFFF');
eq('decode(0xFC000000)', decode(0xfc000000), { error: 'opcode', detail: '63' });
eq('decode unknown funct', 'error' in decode(0x00000001), true);

/* ieee754 (2.5) */

eq('encodeSingle(-0.75)', pick(encodeSingle(-0.75), ['sign', 'exponent', 'fraction', 'word']), { sign: 1, exponent: 126, fraction: 0x400000, word: 0xbf400000 });
eq('encodeDouble(-0.75).hex', encodeDouble(-0.75).hex, '0xBFE8000000000000');
eq('encodeDouble(-0.75) exponent', encodeDouble(-0.75).exponent, 1022);
eq('L7-27 values', [0.5, -0.4375, 0.0625].map((x) => toHex(encodeSingle(x).word)), ['0x3F000000', '0xBEE00000', '0x3D800000']);
eq('encodeSingle(1)', toHex(encodeSingle(1).word), '0x3F800000');
eq('encodeSingle(0.1)', [toHex(encodeSingle(0.1).word), encodeSingle(0.1).stored], ['0x3DCCCCCD', 0.10000000149011612]);
eq('decodeSingle(0x00800000)', pick(decodeSingle(0x00800000), ['kind', 'exponent', 'value']), { kind: 'normal', exponent: 1, value: 1.1754943508222875e-38 });
eq('decodeSingle(0x7F7FFFFF)', pick(decodeSingle(0x7f7fffff), ['kind', 'exponent', 'value']), { kind: 'normal', exponent: 254, value: 3.4028234663852886e38 });
eq('zeros', [decodeSingle(0).kind, decodeSingle(0).sign, decodeSingle(0x80000000).kind, decodeSingle(0x80000000).sign], ['zero', 0, 'zero', 1]);
eq('infinities', [decodeSingle(0x7f800000).kind, decodeSingle(0x7f800000).sign, decodeSingle(0xff800000).kind, decodeSingle(0xff800000).sign], ['infinity', 0, 'infinity', 1]);
eq('nan', decodeSingle(0x7fc00000).kind, 'nan');
eq('denormal 1', pick(decodeSingle(0x00000001), ['kind', 'value']), { kind: 'denormal', value: 1.401298464324817e-45 });
eq('denormal max', pick(decodeSingle(0x007fffff), ['kind', 'value']), { kind: 'denormal', value: 1.1754942106924411e-38 });
eq('slide figures', [fmtSig(decodeSingle(0x00800000).value), fmtSig(decodeSingle(0x7f7fffff).value)], ['1.1754944e-38', '3.4028235e38']);
eq('normalForm(-0.75)', normalForm(-0.75), { negative: true, significandBits: '1.1', exponent: -1 });
eq('multiplySteps L7-35', pick(multiplySteps(0x83c00000, 0x70400000), ['expSum', 'expBiased', 'product', 'shifted', 'exponent', 'fraction', 'sign', 'word']), {
  expSum: 231,
  expBiased: 104,
  product: '10.01',
  shifted: true,
  exponent: 105,
  fraction: 0x100000,
  sign: 1,
  word: 0xb4900000,
});
{
  const m = multiplySteps(0x83c00000, 0x70400000);
  eq('L7-35 operands', 'error' in m ? m : [m.signA, m.expA, m.sigA, m.signB, m.expB, m.sigB, m.inexact], [1, 7, '1.1', 0, 224, '1.1', false]);
  eq('L7-35 result value', fmtSig(decodeSingle(0xb4900000).value), fmtSig(-1.125 * 2 ** (105 - 127)));
  const p = resolvePreset({ preset: 'l7-35' }, IEEE_PRESETS, 'l7-23');
  eq('preset l7-35 key', p, { mul: '0x83C00000,0x70400000' });
}
eq('multiply 1.5 x 1.5 no shift', pick(multiplySteps(0x3fc00000, 0x3f800000), ['product', 'shifted', 'word']), { product: '1.1', shifted: false, word: 0x3fc00000 });
eq('multiply overflow', pick(multiplySteps(0x7f000000, 0x7f000000), ['overflow', 'word']), { overflow: true, word: null });
eq('multiply underflow', pick(multiplySteps(0x00800000, 0x00800000), ['underflow', 'word']), { underflow: true, word: null });
eq('multiply zero operand', multiplySteps(0, 0x3f800000), { error: 'operand', detail: 'a' });
eq('multiply inexact', (multiplySteps(singleBits1(0.1), singleBits1(0.1)) as { inexact: boolean }).inexact, true);
eq('no keys is l7-23', resolvePreset({}, IEEE_PRESETS, 'l7-23'), { value: '-0.75' });
function singleBits1(x: number) {
  return encodeSingle(x).word;
}

/* keys.ts agrees with the presets */

{
  const re = (spec: string) => new RegExp(spec.replace(/^regex:/, ''));
  const K = KEYS as Record<string, Record<string, string>>;
  const presetsOf = (spec: string) => spec.replace(/^oneOf:/, '').split('|');
  eq('cpu-time preset names', presetsOf(K['cpu-time'].preset), Object.keys(CPU_PRESETS));
  eq('weighted-cpi preset names', presetsOf(K['weighted-cpi'].preset), Object.keys(CPI_PRESETS));
  eq('amdahl preset names', presetsOf(K['amdahl'].preset), Object.keys(AMDAHL_PRESETS));
  eq('mips-encoder preset names', presetsOf(K['mips-encoder'].preset), Object.keys(MIPS_PRESETS));
  eq('ieee754 preset names', presetsOf(K['ieee754'].preset), Object.keys(IEEE_PRESETS));
  const tables: [string, Record<string, Record<string, string>>][] = [
    ['cpu-time', CPU_PRESETS],
    ['weighted-cpi', CPI_PRESETS],
    ['amdahl', AMDAHL_PRESETS],
    ['mips-encoder', MIPS_PRESETS],
    ['ieee754', IEEE_PRESETS],
  ];
  for (const [id, table] of tables)
    for (const [name, keys] of Object.entries(table))
      for (const [k, v] of Object.entries(keys)) {
        const spec = K[id][k];
        const ok =
          spec === undefined ? false
          : spec.startsWith('regex:') ? re(spec).test(v)
          : spec === 'num' ? /^\d+(\.\d+)?$/.test(v)
          : spec === 'unit' ? /^\d+(\.\d+)?$/.test(v) && +v <= 1
          : spec === 'hex:8' ? /^0x[0-9A-Fa-f]{1,8}$/.test(v)
          : true;
        eq(`${id} ${name} ${k}=${v} passes its key check`, ok, true);
      }
  eq('asm key refuses a dollar sign', re(K['mips-encoder'].asm).test('add,$4,3,2'), false);
}

console.log(`perf-isa widgets: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
