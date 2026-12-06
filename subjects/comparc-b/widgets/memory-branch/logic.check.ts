// Self-check of the memory-branch pack logic: every check case of
// /tmp/comparc-widgets/PROPOSAL.md for branch-predictor (3.1), cache-address
// (3.2), cache-trace (3.3) and cache-performance (3.4), plus each preset
// against its expected output. publish.ts runs every *.check.ts of a pack
// folder. Run alone with: node <pack>/logic.check.ts
import {
  BP_PRESETS,
  CA_PRESETS,
  CP_PRESETS,
  CT_PRESETS,
  blocksFromKb,
  entriesFor,
  evaluate,
  expandTrace,
  fmt,
  geometry,
  parseRefs,
  place,
  resolvePreset,
  simulateCache,
  simulatePredictor,
  tableBits,
} from './logic.ts';
import type { AddrUnit, CacheResult, Fsm, Geometry, Outcome, PerfIn, PerfResult, Placed, Policy } from './logic.ts';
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
const pick = (o: object, keys: string[]) => Object.fromEntries(keys.map((k) => [k, (o as Record<string, unknown>)[k]]));

/* ==== branch-predictor (3.1) ==== */

const run = (m: number, n: number, fsm: Fsm, init: string, trace: string) => simulatePredictor({ m, n, fsm, init, trace: expandTrace(trace) as Outcome[] });
const missAt = (r: ReturnType<typeof run>) => r.rows.flatMap((row, i) => (row.hit ? [] : [i + 1]));
{
  const t = expandTrace('9T,N');
  eq('bp: expand 9T,N', t && [t.length, t.filter((o) => o.taken).length, t[9].taken, t.every((o) => o.branch === 'a')], [10, 9, false, true]);
  eq('bp: expand aT,b2N', expandTrace('aT,b2N'), [
    { branch: 'a', taken: true },
    { branch: 'b', taken: false },
    { branch: 'b', taken: false },
  ]);
  eq('bp: expand T,,N', expandTrace('T,,N'), null);
  eq('bp: expand eT', expandTrace('eT'), null);

  const r1 = run(0, 1, 'slide', '0', '9T,N');
  eq('bp: n1 init 0 9T,N', [missAt(r1), r1.misses, r1.total, r1.accuracy], [[1, 10], 2, 10, 80]);
  const r2 = run(0, 1, 'slide', '0', '9T,N,9T,N');
  eq('bp: n1 init 0 twice (L25-6)', [missAt(r2), r2.misses, r2.total, r2.accuracy], [[1, 10, 11, 20], 4, 20, 80]);
  const r3 = run(0, 2, 'slide', '11', '9T,N,9T,N');
  eq('bp: n2 slide init 11 (L25-7)', [missAt(r3), r3.accuracy, r3.final.a], [[10, 20], 90, ['10']]);
  eq('bp: n2 slide state 10 after each exit, 11 on next taken', [r3.rows[9].after, r3.rows[10].before, r3.rows[10].after], ['10', '10', '11']);
  const r4 = run(0, 2, 'counter', '11', '9T,N,9T,N');
  eq('bp: n2 counter init 11 same', [missAt(r4), r4.accuracy, r4.final.a], [[10, 20], 90, ['10']]);
  const r5 = run(0, 2, 'slide', '00', '9T,N,9T,N');
  eq('bp: n2 slide init 00', [missAt(r5), r5.accuracy], [[1, 2, 10, 20], 80]);
  const r6 = run(0, 2, 'slide', '11', 'N,N,T,T');
  eq('bp: slide N,N,T,T', [r6.rows.map((r) => r.before), r6.misses, r6.final.a[0]], [['11', '10', '00', '01'], 4, '11']);
  const r7 = run(0, 2, 'counter', '11', 'N,N,T,T');
  eq('bp: counter N,N,T,T', [r7.rows.map((r) => r.before), r7.misses, r7.final.a[0]], [['11', '10', '01', '10'], 3, '11']);
  const corr = 'aT,bT,aN,bN,aT,bT,aN,bN';
  const r8 = run(0, 1, 'slide', '0', corr);
  eq('bp: L25-14 all 8 mispredicted', r8.misses, 8);
  const r9 = run(1, 1, 'slide', '0', corr);
  eq('bp: L25-15 misses at 1 and 2', missAt(r9), [1, 2]);
  eq('bp: L25-15 history before each', r9.rows.map((r) => r.history), ['0', '1', '1', '0', '0', '1', '1', '0']);
  eq('bp: L25-15 entry X or Y', r9.rows.map((r) => (r.entry ? 'Y' : 'X')), ['X', 'Y', 'Y', 'X', 'X', 'Y', 'Y', 'X']);
  eq('bp: L25-15 final rows a = 1/0, b = 0/1', [r9.final.a.join('/'), r9.final.b.join('/')], ['1/0', '0/1']);
  eq('bp: L25-15 rows after the first pass as on the slide', r9.rows.slice(0, 4).map((r) => r.tableAfter.join('/')), ['1/0', '0/1', '1/0', '0/1']);
  eq('bp: m1 T,N,T,N... 1 miss', run(1, 1, 'slide', '0', 'T,N,T,N,T,N,T,N').misses, 1);
  eq('bp: m0 T,N,T,N... 8 misses', run(0, 1, 'slide', '0', 'T,N,T,N,T,N,T,N').misses, 8);
  eq('bp: m2 history is shared and shifts in at the right', run(2, 1, 'slide', '0', 'aT,bN,aT').rows.map((r) => r.history), ['00', '01', '10']);

  eq('bp: tableBits (0,2) 4K', tableBits(0, 2, 4096), 8192);
  eq('bp: tableBits (2,2) 16', tableBits(2, 2, 16), 128);
  eq('bp: entriesFor (2,2) 8K', entriesFor(2, 2, 8192), { entries: 1024, addressBits: 10 });
  eq('bp: entriesFor (2,2) 100', entriesFor(2, 2, 100), null);
  eq('bp: entriesFor not a power of 2', entriesFor(0, 2, 24), null);

  // presets reproduce their rows
  const keysOf = (name: string) => resolvePreset({ preset: name }, BP_PRESETS, 'l25-6');
  const runPreset = (name: string) => {
    const k = keysOf(name);
    return run(Number(k.m ?? '0'), Number(k.n), (k.fsm as Fsm) ?? 'slide', k.init, k.trace);
  };
  eq('bp: preset l25-6', [missAt(runPreset('l25-6')), runPreset('l25-6').accuracy], [[1, 10, 11, 20], 80]);
  eq('bp: preset l25-7', [missAt(runPreset('l25-7')), runPreset('l25-7').accuracy], [[10, 20], 90]);
  eq('bp: preset l25-14', runPreset('l25-14').misses, 8);
  eq('bp: preset l25-15', missAt(runPreset('l25-15')), [1, 2]);
  const size = (name: string) => {
    const k = keysOf(name);
    return k.budget ? entriesFor(Number(k.m), Number(k.n), Number(k.budget)) : tableBits(Number(k.m), Number(k.n), Number(k.entries));
  };
  eq('bp: presets l25-21a, b, c', [size('l25-21a'), size('l25-21b'), size('l25-21c')], [8192, 128, { entries: 1024, addressBits: 10 }]);
  eq('bp: no keys gives l25-6', resolvePreset({}, BP_PRESETS, 'l25-6'), BP_PRESETS['l25-6']);
}

/* ==== cache-address (3.2) ==== */

const geo = (abits: number, bsize: number, blocks: number, ways: number, unit: AddrUnit) => geometry({ abits, bsize, blocks, ways, unit }) as Geometry;
const g4 = (g: Geometry) => pick(g, ['sets', 'offsetBits', 'indexBits', 'tagBits']);
const pl = (g: Geometry, a: number) => pick(place(g, a) as Placed, ['blockAddress', 'indexValue', 'tagValue', 'offsetValue']);
{
  const e1 = geo(16, 8, 32, 1, 'byte');
  eq('ca: L30-19 geometry', g4(e1), { sets: 32, offsetBits: 3, indexBits: 5, tagBits: 8 });
  eq('ca: L30-19 0x111B', pl(e1, 0x111b), { blockAddress: 547, indexValue: 3, tagValue: 17, offsetValue: 3 });
  const p1 = place(e1, 0x111b) as Placed;
  eq('ca: L30-19 0x111B fields', [p1.tag, p1.index, p1.offset], ['00010001', '00011', '011']);
  eq('ca: L30-19 0xC334', pl(e1, 0xc334), { blockAddress: 6246, indexValue: 6, tagValue: 195, offsetValue: 4 });
  const p2 = place(e1, 0xc334) as Placed;
  eq('ca: L30-19 0xC334 fields', [p2.tag, p2.index], ['11000011', '00110']);
  eq('ca: L30-19 0xE335', pl(e1, 0xe335), { blockAddress: 7270, indexValue: 6, tagValue: 227, offsetValue: 5 });
  const p3 = place(e1, 0xe335) as Placed;
  eq('ca: L30-19 0xE335 fields', [p3.tag, p3.index], ['11100011', '00110']);

  eq('ca: L30-20', pick(geo(32, 4, 1024, 1, 'byte'), ['offsetBits', 'indexBits', 'tagBits', 'bitsPerBlock', 'totalBits']), { offsetBits: 2, indexBits: 10, tagBits: 20, bitsPerBlock: 53, totalBits: 54272 });
  eq('ca: L30-21', pick(geo(32, 4, 16384, 1, 'byte'), ['indexBits', 'tagBits']), { indexBits: 14, tagBits: 16 });
  eq('ca: L30-25', pick(geo(32, 16, 4096, 1, 'byte'), ['offsetBits', 'indexBits', 'tagBits']), { offsetBits: 4, indexBits: 12, tagBits: 16 });
  eq('ca: blocksFromKb', [blocksFromKb(128, 4), blocksFromKb(128, 16)], [32768, 8192]);
  eq('ca: L30-28 first', pick(geo(32, 4, 32768, 1, 'byte'), ['indexBits', 'tagBits', 'bitsPerBlock', 'totalBits']), { indexBits: 15, tagBits: 15, bitsPerBlock: 48, totalBits: 1572864 });
  eq('ca: L30-28 second', pick(geo(32, 16, 8192, 1, 'byte'), ['indexBits', 'tagBits', 'bitsPerBlock', 'totalBits']), { indexBits: 13, tagBits: 15, bitsPerBlock: 144, totalBits: 1179648 });
  eq('ca: L30-28 totals in Kbits and KB', [1572864 / 1024, 1572864 / 8 / 1024, 1179648 / 1024, 1179648 / 8 / 1024], [1536, 192, 1152, 144]);
  eq('ca: textbook 16 KB 4-word', pick(geo(32, 16, 1024, 1, 'byte'), ['tagBits', 'bitsPerBlock', 'totalBits']), { tagBits: 18, bitsPerBlock: 147, totalBits: 150528 });
  eq('ca: L30-28 third, 1200', pl(geo(32, 16, 64, 1, 'byte'), 1200), { blockAddress: 75, indexValue: 11, tagValue: 1, offsetValue: 0 });
  eq('ca: L30-37 fully associative', pick(geo(16, 4, 512, 512, 'word'), ['sets', 'indexBits', 'tagBits', 'offsetBits', 'totalBits']), { sets: 1, indexBits: 0, tagBits: 14, offsetBits: 2, totalBits: null });
  eq('ca: L30-40 2-way', pick(geo(16, 4, 512, 2, 'word'), ['sets', 'indexBits', 'tagBits']), { sets: 256, indexBits: 8, tagBits: 6 });
  eq('ca: 16, 4, 512 direct mapped words', pick(geo(16, 4, 512, 1, 'word'), ['indexBits', 'tagBits']), { indexBits: 9, tagBits: 5 });
  eq('ca: L30-49 4-way', pick(geo(32, 4, 1024, 4, 'byte'), ['sets', 'indexBits', 'tagBits']), { sets: 256, indexBits: 8, tagBits: 22 });
  eq('ca: ways above blocks', geometry({ abits: 32, bsize: 4, blocks: 4, ways: 8, unit: 'byte' }), { error: 'waysOver' });
  eq('ca: fields wider than abits', geometry({ abits: 8, bsize: 16, blocks: 64, ways: 1, unit: 'byte' }), { error: 'tooWide' });
  eq('ca: block size not a power of 2', geometry({ abits: 32, bsize: 12, blocks: 64, ways: 1, unit: 'byte' }), { error: 'bsize' });
  eq('ca: address outside the width', place(e1, 0x10000), { error: 'range' });
  const wide = place(geo(64, 64, 1024, 1, 'byte'), 2n ** 63n + 5n) as Placed;
  eq('ca: 64-bit address', [wide.bits.length, wide.offsetValue, wide.tag.length, wide.tagText], [64, 5, 48, String(2n ** 47n)]);

  // presets give the expected widths
  const fromKeys = (name: string) => {
    const k = CA_PRESETS[name];
    const bsize = Number(k.bsize);
    const blocks = k.blocks ? Number(k.blocks) : blocksFromKb(Number(k.kb), bsize);
    return geo(Number(k.abits), bsize, blocks, Number(k.ways ?? '1'), (k.unit as AddrUnit) ?? 'byte');
  };
  eq(
    'ca: presets tag, index, offset',
    Object.keys(CA_PRESETS).map((n) => {
      const g = fromKeys(n);
      return [n, g.tagBits, g.indexBits, g.offsetBits];
    }),
    [
      ['l30-19', 8, 5, 3],
      ['l30-20', 20, 10, 2],
      ['l30-21', 16, 14, 2],
      ['l30-25', 16, 12, 4],
      ['l30-28a', 15, 15, 2],
      ['l30-28b', 15, 13, 4],
      ['l30-28c', 22, 6, 4],
      ['l30-37', 14, 0, 2],
      ['l30-40', 6, 8, 2],
      ['l30-49', 22, 8, 2],
    ],
  );
  eq('ca: preset l30-28a total', [fromKeys('l30-28a').blocks, fromKeys('l30-28a').totalBits], [32768, 1572864]);
  eq('ca: preset l30-28b total', [fromKeys('l30-28b').blocks, fromKeys('l30-28b').totalBits], [8192, 1179648]);
  eq('ca: preset l30-28c block 11', pl(fromKeys('l30-28c'), 1200).indexValue, 11);
  eq('ca: preset l30-19 line 3', pl(fromKeys('l30-19'), 0x111b).indexValue, 3);
}

/* ==== cache-trace (3.3) ==== */

const sim = (blocks: number, ways: number, refs: number[], policy: Policy = 'lru', bsize = 1) => simulateCache({ blocks, ways, bsize, refs, policy }) as CacheResult;
const hm = (r: CacheResult) => r.rows.map((x) => (x.hit ? 'H' : 'M')).join(' ');
const ctPreset = (name: string) => {
  const k = CT_PRESETS[name];
  return sim(Number(k.blocks), Number(k.ways ?? '1'), parseRefs(k.refs) as number[]);
};
{
  const a = ctPreset('l30-13');
  eq('ct: L30-13 pattern', hm(a), 'M M H H M M H M');
  eq('ct: L30-13 sets and tags', a.rows.map((r) => [r.addr, r.set, r.tag]), [
    [22, 6, 2],
    [26, 2, 3],
    [22, 6, 2],
    [26, 2, 3],
    [16, 0, 2],
    [3, 3, 0],
    [16, 0, 2],
    [18, 2, 2],
  ]);
  eq('ct: L30-13 18 evicts 26', a.rows[7].evicted, 26);
  eq('ct: L30-13 misses and hits', [a.misses, a.hits], [5, 3]);
  eq('ct: L30-13 final cache', a.rows[7].sets, [[16], [null], [18], [3], [null], [null], [22], [null]]);
  const b = ctPreset('l30-46');
  eq('ct: L30-46', [hm(b), b.rows.map((r) => r.evicted), b.misses], ['M M M M M', [null, 0, 8, null, 0], 5]);
  eq('ct: L30-46 final', b.rows[4].sets, [[8], [null], [6], [null]]);
  const c = ctPreset('l30-47');
  eq('ct: L30-47', [hm(c), c.rows.map((r) => r.evicted), c.misses], ['M M H M M', [null, null, null, 8, 0], 4]);
  eq('ct: L30-47 final set 0 in column order', c.rows[4].sets[0], [8, 6]);
  eq('ct: L30-47 columns after each reference', c.rows.map((r) => r.sets[0]), [
    [0, null],
    [0, 8],
    [0, 8],
    [0, 6],
    [8, 6],
  ]);
  const d = ctPreset('l30-48');
  eq('ct: L30-48', [hm(d), d.rows.every((r) => r.evicted === null), d.misses], ['M M H M H', true, 3]);
  eq('ct: L30-48 final', d.rows[4].sets[0], [0, 8, 6, null]);
  const e = sim(2, 2, [0, 2, 0, 4, 2], 'lru');
  eq('ct: 2 blocks 2 ways lru', [hm(e), e.rows[3].evicted, e.rows[4].evicted, e.misses], ['M M H M M', 2, 0, 4]);
  const f = sim(2, 2, [0, 2, 0, 4, 2], 'fifo');
  eq('ct: 2 blocks 2 ways fifo', [hm(f), f.rows[3].evicted, f.misses], ['M M H M H', 0, 3]);
  const g = sim(4, 1, [0, 1, 2, 3, 4, 16, 0], 'lru', 4);
  eq('ct: 4-word blocks', [g.rows.map((r) => r.blockAddress), hm(g), g.misses], [[0, 0, 0, 0, 1, 4, 0], 'M H H H M M M', 4]);
  eq('ct: ways 3', simulateCache({ blocks: 4, ways: 3, bsize: 1, refs: [0], policy: 'lru' }), { error: 'ways' });
  eq('ct: ways above blocks', simulateCache({ blocks: 4, ways: 8, bsize: 1, refs: [0], policy: 'lru' }), { error: 'waysOver' });
  eq('ct: more than 64 blocks', simulateCache({ blocks: 128, ways: 1, bsize: 1, refs: [0], policy: 'lru' }), { error: 'blocks' });
  eq('ct: parse refs', [parseRefs('0, 8,0'), parseRefs('1,x'), parseRefs('')], [[0, 8, 0], null, null]);
}

/* ==== cache-performance (3.4) ==== */

const ev = (p: PerfIn) => evaluate(p) as PerfResult;
const f4 = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? fmt(v) : v]));
const cpPreset = (name: string): PerfIn => {
  const k = CP_PRESETS[name];
  const n = (key: string) => (k[key] === undefined ? undefined : Number(k[key]));
  return { mode: (k.mode as 'cpi' | 'amat') ?? 'cpi', base: Number(k.base), miss: Number(k.miss), dmiss: n('dmiss'), mem: n('mem'), penalty: Number(k.penalty), l2hit: n('l2hit'), l2miss: n('l2miss'), gmiss: n('gmiss'), cycle: n('cycle') };
};
{
  const a = ev({ base: 2, miss: 2, dmiss: 4, mem: 36, penalty: 40 });
  eq('cp: L30-31', f4(pick(a, ['instrPart', 'dataPart', 'stall', 'result', 'ratio'])), { instrPart: '0.8', dataPart: '0.576', stall: '1.376', result: '3.376', ratio: '1.688' });
  const b = ev({ base: 1, miss: 2, dmiss: 4, mem: 36, penalty: 40 });
  eq('cp: L30-33', f4(pick(b, ['result', 'ratio'])), { result: '2.376', ratio: '2.376' });
  const c = ev({ base: 2, miss: 2, dmiss: 4, mem: 36, penalty: 80 });
  eq('cp: L30-34', f4(pick(c, ['instrPart', 'dataPart', 'stall', 'result', 'ratio'])), { instrPart: '1.6', dataPart: '1.152', stall: '2.752', result: '4.752', ratio: '2.376' });
  const d = ev({ base: 1, miss: 5, penalty: 200, cycle: 2 });
  eq('cp: one level in ns', f4(pick(d, ['penaltyCycles', 'stall', 'result'])), { penaltyCycles: '100', stall: '5', result: '6' });
  const e = ev({ base: 1, miss: 5, penalty: 200, l2hit: 20, gmiss: 2, cycle: 2 });
  eq('cp: L30-55 two levels', f4(pick(e, ['l2Cycles', 'localL2', 'effectivePenalty', 'stall', 'result'])), { l2Cycles: '10', localL2: '0.4', effectivePenalty: '50', stall: '2.5', result: '3.5' });
  eq('cp: L30-55 one level and speedup', [fmt(e.oneLevel.result), fmt(e.oneLevel.result / e.result), (e.oneLevel.result / e.result).toFixed(2)], ['6', '1.7143', '1.71']);
  eq('cp: L30-55 slide form 1 + 5% x 10 + 2% x 100', [fmt(e.l2Part as number), fmt(e.memPart as number)], ['0.5', '2']);
  const f = ev({ base: 1, miss: 4, l2hit: 10, l2miss: 50, penalty: 100 });
  eq('cp: L30-56', f4(pick(f, ['globalL2', 'effectivePenalty', 'stall', 'result'])), { globalL2: '0.02', effectivePenalty: '60', stall: '2.4', result: '3.4' });
  eq('cp: both L2 rates', evaluate({ base: 1, miss: 4, l2hit: 10, l2miss: 50, gmiss: 2, penalty: 100 }), { error: 'bothRates' });
  eq('cp: global above L1', evaluate({ base: 1, miss: 4, l2hit: 10, gmiss: 5, penalty: 100 }), { error: 'globalAbove' });
  eq('cp: second level without a rate', evaluate({ base: 1, miss: 4, l2hit: 10, penalty: 100 }), { error: 'needRate' });
  eq('cp: rate without a second level', evaluate({ base: 1, miss: 4, l2miss: 50, penalty: 100 }), { error: 'needL2' });
  eq('cp: percent above 100', evaluate({ base: 1, miss: 140, penalty: 100 }), { error: 'percent' });

  // presets reproduce their rows
  const r = (name: string) => ev(cpPreset(name));
  eq('cp: preset l30-31', [fmt(r('l30-31').result), fmt(r('l30-31').ratio as number)], ['3.376', '1.688']);
  eq('cp: preset l30-33', [fmt(r('l30-33').result), fmt(r('l30-33').ratio as number)], ['2.376', '2.376']);
  eq('cp: preset l30-34', [fmt(r('l30-34').stall), fmt(r('l30-34').result), fmt(r('l30-34').ratio as number)], ['2.752', '4.752', '2.376']);
  eq('cp: preset l30-54', [fmt(r('l30-54').penaltyCycles), fmt(r('l30-54').l2Cycles as number), fmt(r('l30-54').oneLevel.result), fmt(r('l30-54').result)], ['100', '10', '6', '3.5']);
  eq('cp: preset l30-56', [r('l30-56').mode, fmt(r('l30-56').result), fmt(r('l30-56').globalL2 as number)], ['amat', '3.4', '0.02']);
}

/* ==== keys match the presets ==== */
{
  const presetsOf = (spec: string) => spec.replace(/^oneOf:/, '').split('|');
  eq('keys: branch-predictor presets', presetsOf(KEYS['branch-predictor'].preset), Object.keys(BP_PRESETS));
  eq('keys: cache-address presets', presetsOf(KEYS['cache-address'].preset), Object.keys(CA_PRESETS));
  eq('keys: cache-trace presets', presetsOf(KEYS['cache-trace'].preset), Object.keys(CT_PRESETS));
  eq('keys: cache-performance presets', presetsOf(KEYS['cache-performance'].preset), Object.keys(CP_PRESETS));
  const traceRe = new RegExp(KEYS['branch-predictor'].trace.replace(/^regex:/, ''));
  eq('keys: trace regex', ['9T,N,9T,N', 'aT,bT,aN,bN', 'b12N', 'T,,N', 'eT', '9t'].map((v) => traceRe.test(v)), [true, true, true, false, false, false]);
  const initRe = new RegExp(KEYS['branch-predictor'].init.replace(/^regex:/, ''));
  eq('keys: init regex', ['0', '11', '111', '2'].map((v) => initRe.test(v)), [true, true, false, false]);
  // every preset value passes its own key's spec (the checker's rules, restated)
  const specOk = (spec: string, v: string): boolean => {
    const [kind, ...rest] = spec.split(':');
    const arg = rest.join(':');
    if (kind === 'oneOf') return arg.split('|').includes(v);
    if (kind === 'regex') return new RegExp(arg).test(v);
    if (kind === 'range') {
      const [lo, hi] = arg.split('..').map(Number);
      return /^\d+$/.test(v) && +v >= lo && +v <= hi;
    }
    if (kind === 'pow2') return /^\d+$/.test(v) && +v >= 1 && (+v & (+v - 1)) === 0;
    if (kind === 'int') return /^\d+$/.test(v);
    if (kind === 'num') return /^\d+(\.\d+)?$/.test(v);
    if (kind === 'intList') return /^\d+(,\d+)*$/.test(v);
    if (kind === 'addr') return /^\d+$/.test(v) || /^0x[0-9A-Fa-f]{1,8}$/.test(v);
    if (kind === 'step') return v === 'end' || /^\d+$/.test(v);
    return false;
  };
  const tables: [keyof typeof KEYS, Record<string, Record<string, string>>][] = [
    ['branch-predictor', BP_PRESETS],
    ['cache-address', CA_PRESETS],
    ['cache-trace', CT_PRESETS],
    ['cache-performance', CP_PRESETS],
  ];
  const bad: string[] = [];
  for (const [w, table] of tables) {
    const keys = KEYS[w] as Record<string, string>;
    for (const [name, kv] of Object.entries(table)) for (const [k, v] of Object.entries(kv)) if (!keys[k] || !specOk(keys[k], v)) bad.push(`${w} ${name} ${k}=${v}`);
  }
  eq('keys: every preset value passes its spec', bad, []);
}

console.log(`memory-branch widgets: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
