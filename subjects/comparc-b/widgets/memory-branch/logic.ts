// Pure logic of the memory-branch pack (no React, no wording), so
// logic.check.ts can test it with plain node. Spec:
// /tmp/comparc-widgets/PROPOSAL.md sections 3.1 to 3.4. Sections below:
// helpers, branch-predictor, cache-address, cache-trace, cache-performance.
// Every sentence a student reads is in strings.ts.

/* ==== helpers ==== */

/** Rounded to 4 decimals (section 1, rule 5 of the proposal). */
export function round4(n: number): number {
  const r = Math.round(n * 1e4) / 1e4;
  return Object.is(r, -0) ? 0 : r;
}

/** A number with up to 4 decimals, trailing zeros trimmed. */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  return String(round4(n));
}

/** "{a} x {b}" style templates: each {name} is replaced by vars[name]. */
export function fill(t: string, vars: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** True for 1, 2, 4, 8 and so on. */
export function isPow2(n: number): boolean {
  return Number.isInteger(n) && n >= 1 && 2 ** Math.round(Math.log2(n)) === n;
}

/** log2 of a power of 2. */
export function log2i(n: number): number {
  return Math.round(Math.log2(n));
}

/** A key value that is a non negative number, else null. */
export function parseNum(v: string | undefined): number | null {
  return v !== undefined && /^\d+(\.\d+)?$/.test(v.trim()) ? Number(v.trim()) : null;
}

/** A key value that is a non negative integer, else null. */
export function parseInt10(v: string | undefined): number | null {
  return v !== undefined && /^\d+$/.test(v.trim()) ? Number(v.trim()) : null;
}

/** The "step" key: 0, a number, or end (Infinity). Absent or malformed gives 0. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return Infinity;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

export type PresetTable = Record<string, Record<string, string>>;

/**
 * The keys a widget works from: the named preset with the other keys laid
 * over it; with no keys at all (or only an unknown preset name) the default
 * preset; otherwise the keys as given.
 */
export function resolvePreset(p: Record<string, string>, table: PresetTable, def: string): Record<string, string> {
  const rest: Record<string, string> = {};
  for (const [k, v] of Object.entries(p || {})) if (k !== 'preset' && v !== '') rest[k] = v;
  const name = p ? p.preset : undefined;
  if (name && table[name]) return { ...table[name], ...rest };
  if (Object.keys(rest).length === 0) return { ...table[def] };
  return rest;
}

/* ==== branch-predictor (3.1) ==== */

export type Fsm = 'slide' | 'counter';

export interface Outcome {
  branch: string;
  taken: boolean;
}

/** Most branch executions a trace may expand to. */
export const TRACE_MAX = 200;

/**
 * "9T,N" or "aT,b2N" to one item per branch execution. A token is an
 * optional branch letter a to d (default a), an optional repeat count of 1
 * to 99, then T or N. Null when a token is malformed or the list is empty.
 */
export function expandTrace(text: string): Outcome[] | null {
  const s = String(text).replace(/\s+/g, '');
  if (!s) return null;
  const out: Outcome[] = [];
  for (const tok of s.split(',')) {
    const m = /^([a-d]?)(\d{0,2})([TNtn])$/.exec(tok);
    if (!m) return null;
    const count = m[2] === '' ? 1 : Number(m[2]);
    if (count < 1) return null;
    for (let i = 0; i < count; i += 1) out.push({ branch: m[1] || 'a', taken: m[3].toUpperCase() === 'T' });
  }
  return out;
}

/**
 * The 2-bit machine of the figure on L25-7 ([after not taken, after taken]).
 * It is not a saturating counter: 10 goes to 00 on not taken, 01 to 11 on taken.
 */
export const SLIDE_FSM: Record<string, [string, string]> = {
  '11': ['10', '11'],
  '10': ['00', '11'],
  '01': ['00', '11'],
  '00': ['00', '01'],
};

/** The state of one entry after an outcome. n = 1: the last outcome. n = 2: the L25-7 figure or a saturating counter (L25-10). */
export function nextState(state: string, taken: boolean, n: number, fsm: Fsm): string {
  if (n === 1) return taken ? '1' : '0';
  if (n === 2 && fsm === 'slide') return SLIDE_FSM[state][taken ? 1 : 0];
  const max = 2 ** n - 1;
  const v = parseInt(state, 2);
  const next = taken ? Math.min(max, v + 1) : Math.max(0, v - 1);
  return next.toString(2).padStart(n, '0');
}

/** Predict taken when the left bit of the state is 1. */
export function predictsTaken(state: string): boolean {
  return state[0] === '1';
}

export interface PredictorIn {
  m: number;
  n: number;
  fsm: Fsm;
  init: string;
  trace: Outcome[];
}

export interface PredictorRow {
  branch: string;
  /** Global history before this execution, m bits (empty when m = 0). */
  history: string;
  /** Entry of the branch's row selected by the history. */
  entry: number;
  before: string;
  predicted: boolean;
  taken: boolean;
  hit: boolean;
  after: string;
  /** The branch's whole row after this execution, entry 0 first. */
  tableAfter: string[];
}

export interface PredictorResult {
  rows: PredictorRow[];
  misses: number;
  total: number;
  /** Percent of executions predicted correctly. */
  accuracy: number;
  /** Branch letters in order of first use. */
  branches: string[];
  /** Each branch's row after the run. */
  final: Record<string, string[]>;
}

/** True when init is n bits. */
export function initOk(init: string, n: number): boolean {
  return new RegExp(`^[01]{${n}}$`).test(init);
}

/**
 * An (m,n) predictor over a trace (L25-16). Each branch has its own row of
 * 2^m n-bit entries; one global history of m bits, shared by all branches,
 * starts at all zeros (not taken) and takes each outcome in at the right.
 * The history value selects the entry (for m = 1: X after not taken, Y after taken).
 */
export function simulatePredictor(p: PredictorIn): PredictorResult {
  const size = 2 ** p.m;
  const tables: Record<string, string[]> = {};
  const branches: string[] = [];
  let history = '0'.repeat(p.m);
  const rows: PredictorRow[] = [];
  let misses = 0;
  for (const o of p.trace) {
    if (!tables[o.branch]) {
      tables[o.branch] = Array.from({ length: size }, () => p.init);
      branches.push(o.branch);
    }
    const row = tables[o.branch];
    const entry = p.m ? parseInt(history, 2) : 0;
    const before = row[entry];
    const predicted = predictsTaken(before);
    const hit = predicted === o.taken;
    if (!hit) misses += 1;
    const after = nextState(before, o.taken, p.n, p.fsm);
    row[entry] = after;
    rows.push({ branch: o.branch, history, entry, before, predicted, taken: o.taken, hit, after, tableAfter: row.slice() });
    if (p.m) history = (history + (o.taken ? '1' : '0')).slice(1);
  }
  const total = rows.length;
  const final: Record<string, string[]> = {};
  for (const b of branches) final[b] = tables[b].slice();
  return { rows, misses, total, accuracy: total ? ((total - misses) / total) * 100 : 0, branches, final };
}

/** Total bits of a (m,n) table: 2^m x n x entries selected by the branch address (L25-21). */
export function tableBits(m: number, n: number, entries: number): number {
  return 2 ** m * n * entries;
}

/** Entries selected by the branch address for a bit budget, and the address bits; null when not exact or not a power of 2. */
export function entriesFor(m: number, n: number, budget: number): { entries: number; addressBits: number } | null {
  const per = 2 ** m * n;
  if (!Number.isInteger(budget) || budget <= 0 || budget % per !== 0) return null;
  const entries = budget / per;
  if (!isPow2(entries)) return null;
  return { entries, addressBits: log2i(entries) };
}

export const BP_PRESETS: PresetTable = {
  'l25-6': { n: '1', init: '0', trace: '9T,N,9T,N' },
  'l25-7': { n: '2', fsm: 'slide', init: '11', trace: '9T,N,9T,N' },
  'l25-14': { m: '0', n: '1', init: '0', trace: 'aT,bT,aN,bN,aT,bT,aN,bN' },
  'l25-15': { m: '1', n: '1', init: '0', trace: 'aT,bT,aN,bN,aT,bT,aN,bN' },
  'l25-21a': { m: '0', n: '2', entries: '4096' },
  'l25-21b': { m: '2', n: '2', entries: '16' },
  'l25-21c': { m: '2', n: '2', budget: '8192' },
};
export const BP_DEFAULT = 'l25-6';

/* ==== cache-address (3.2) ==== */

export type AddrUnit = 'byte' | 'word';

export interface GeoIn {
  abits: number;
  bsize: number;
  blocks: number;
  ways: number;
  unit: AddrUnit;
}

export interface Geometry extends GeoIn {
  sets: number;
  offsetBits: number;
  indexBits: number;
  tagBits: number;
  /** 1 valid bit + tag + data bits (unit byte only; L30-28 leaves the dirty bit out). */
  bitsPerBlock: number | null;
  totalBits: number | null;
}

export type GeoError = 'abits' | 'bsize' | 'blocks' | 'ways' | 'waysOver' | 'tooWide';

/** Field widths and total bits of a cache (L30-19 to L30-28, L30-37 to L30-49). */
export function geometry(g: GeoIn): Geometry | { error: GeoError } {
  if (!Number.isInteger(g.abits) || g.abits < 1 || g.abits > 64) return { error: 'abits' };
  if (!isPow2(g.bsize)) return { error: 'bsize' };
  if (!isPow2(g.blocks)) return { error: 'blocks' };
  if (!isPow2(g.ways)) return { error: 'ways' };
  if (g.ways > g.blocks) return { error: 'waysOver' };
  const sets = g.blocks / g.ways;
  const offsetBits = log2i(g.bsize);
  const indexBits = log2i(sets);
  const tagBits = g.abits - indexBits - offsetBits;
  if (tagBits < 0) return { error: 'tooWide' };
  const bitsPerBlock = g.unit === 'byte' ? 1 + tagBits + 8 * g.bsize : null;
  const totalBits = bitsPerBlock === null ? null : g.blocks * bitsPerBlock;
  return { ...g, sets, offsetBits, indexBits, tagBits, bitsPerBlock, totalBits };
}

/** Blocks of a cache with kb KB of data and bsize-byte blocks (KB = 1024 bytes). */
export function blocksFromKb(kb: number, bsize: number): number {
  return (kb * 1024) / bsize;
}

/** "1200", "0x111B" to a BigInt; null when malformed. */
export function parseAddr(text: string): bigint | null {
  const s = String(text).trim().replace(/_/g, '');
  if (/^\d+$/.test(s)) return BigInt(s);
  if (/^0[xX][0-9A-Fa-f]+$/.test(s)) return BigInt(s);
  return null;
}

export interface Placed {
  bits: string;
  tag: string;
  index: string;
  offset: string;
  blockAddress: number;
  indexValue: number;
  tagValue: number;
  offsetValue: number;
  /** The same values as exact decimal text, for addresses wider than 53 bits. */
  blockText: string;
  tagText: string;
}

/** Where one address lands: its bits cut into tag, index and offset; block address; set = block address modulo sets (L30-11, L30-42). */
export function place(g: Geometry, addr: bigint | number): Placed | { error: 'range' } {
  const a = BigInt(addr);
  if (a < 0n || a >= 1n << BigInt(g.abits)) return { error: 'range' };
  const bits = a.toString(2).padStart(g.abits, '0');
  const block = a >> BigInt(g.offsetBits);
  const idx = block % BigInt(g.sets);
  const tag = block >> BigInt(g.indexBits);
  const off = a & ((1n << BigInt(g.offsetBits)) - 1n);
  return {
    bits,
    tag: bits.slice(0, g.tagBits),
    index: bits.slice(g.tagBits, g.tagBits + g.indexBits),
    offset: bits.slice(g.tagBits + g.indexBits),
    blockAddress: Number(block),
    indexValue: Number(idx),
    tagValue: Number(tag),
    offsetValue: Number(off),
    blockText: block.toString(),
    tagText: tag.toString(),
  };
}

export const CA_PRESETS: PresetTable = {
  'l30-19': { abits: '16', bsize: '8', blocks: '32', addr: '0x111B' },
  'l30-20': { abits: '32', bsize: '4', blocks: '1024' },
  'l30-21': { abits: '32', bsize: '4', blocks: '16384' },
  'l30-25': { abits: '32', bsize: '16', blocks: '4096' },
  'l30-28a': { abits: '32', bsize: '4', kb: '128' },
  'l30-28b': { abits: '32', bsize: '16', kb: '128' },
  'l30-28c': { abits: '32', bsize: '16', blocks: '64', addr: '1200' },
  'l30-37': { unit: 'word', abits: '16', bsize: '4', blocks: '512', ways: '512' },
  'l30-40': { unit: 'word', abits: '16', bsize: '4', blocks: '512', ways: '2' },
  'l30-49': { abits: '32', bsize: '4', blocks: '1024', ways: '4' },
};
export const CA_DEFAULT = 'l30-19';
/** Presets whose slides name the fields tag, line (or set) and word (L30-18, L30-19, L30-37, L30-40); the others use tag, index and offsets. */
export const CA_LINE_NAMES = ['l30-19', 'l30-37', 'l30-40'];
/** Values used for a key that is missing when keys are given without a preset. */
export const CA_FALLBACK = { abits: 32, unit: 'byte' as AddrUnit, bsize: 4, blocks: 1024, ways: 1 };

/* ==== cache-trace (3.3) ==== */

export type Policy = 'lru' | 'fifo';

export interface CacheIn {
  blocks: number;
  ways: number;
  bsize: number;
  refs: number[];
  policy: Policy;
}

export interface CacheRow {
  addr: number;
  blockAddress: number;
  set: number;
  tag: number;
  hit: boolean;
  /** The way (column) that holds the block after the reference. */
  way: number;
  /** Block address thrown out, or null. */
  evicted: number | null;
  /** The cache after the reference: per set, the block address in each way (a way keeps its column until replaced). */
  sets: (number | null)[][];
}

export interface CacheResult {
  rows: CacheRow[];
  misses: number;
  hits: number;
  sets: number;
  indexBits: number;
  offsetBits: number;
}

export type CacheError = 'blocks' | 'ways' | 'waysOver' | 'bsize' | 'refs' | 'refsLong';

export const CACHE_MAX_BLOCKS = 64;
export const REFS_MAX = 40;

/** "0, 8,0" to integers; null when a token is not a whole number of 0 or more. */
export function parseRefs(text: string): number[] | null {
  const parts = String(text).split(',').map((t) => t.trim());
  if (parts.length === 0 || parts.some((t) => !/^\d{1,9}$/.test(t))) return null;
  return parts.map(Number);
}

/**
 * A word address trace through a cache of `blocks` blocks, `ways` per set
 * (1 direct mapped, blocks fully associative). An empty way is used first;
 * otherwise LRU (L30-45) or FIFO picks the way to replace.
 */
export function simulateCache(c: CacheIn): CacheResult | { error: CacheError } {
  if (!isPow2(c.blocks) || c.blocks > CACHE_MAX_BLOCKS) return { error: 'blocks' };
  if (!isPow2(c.ways)) return { error: 'ways' };
  if (c.ways > c.blocks) return { error: 'waysOver' };
  if (!isPow2(c.bsize)) return { error: 'bsize' };
  if (c.refs.length === 0) return { error: 'refs' };
  if (c.refs.length > REFS_MAX) return { error: 'refsLong' };
  const nSets = c.blocks / c.ways;
  type Way = { block: number | null; used: number; born: number };
  const state: Way[][] = Array.from({ length: nSets }, () => Array.from({ length: c.ways }, () => ({ block: null, used: -1, born: -1 })));
  const rows: CacheRow[] = [];
  let misses = 0;
  c.refs.forEach((addr, i) => {
    const blockAddress = Math.floor(addr / c.bsize);
    const set = blockAddress % nSets;
    const tag = Math.floor(blockAddress / nSets);
    const ways = state[set];
    let way = ways.findIndex((w) => w.block === blockAddress);
    let evicted: number | null = null;
    const hit = way >= 0;
    if (hit) ways[way].used = i;
    else {
      misses += 1;
      way = ways.findIndex((w) => w.block === null);
      if (way < 0) {
        way = 0;
        for (let k = 1; k < ways.length; k += 1) {
          const key = c.policy === 'fifo' ? 'born' : 'used';
          if (ways[k][key] < ways[way][key]) way = k;
        }
        evicted = ways[way].block;
      }
      ways[way] = { block: blockAddress, used: i, born: i };
    }
    rows.push({ addr, blockAddress, set, tag, hit, way, evicted, sets: state.map((s) => s.map((w) => w.block)) });
  });
  return { rows, misses, hits: rows.length - misses, sets: nSets, indexBits: log2i(nSets), offsetBits: log2i(c.bsize) };
}

/** Bits shown for the binary address of a trace: enough for the largest address, and at least one tag bit. */
export function addrWidth(refs: number[], indexBits: number, offsetBits: number): number {
  const max = Math.max(0, ...refs);
  const need = max === 0 ? 1 : Math.floor(Math.log2(max)) + 1;
  return Math.max(need, indexBits + offsetBits + 1);
}

export const CT_PRESETS: PresetTable = {
  'l30-13': { blocks: '8', refs: '22,26,22,26,16,3,16,18' },
  'l30-46': { blocks: '4', ways: '1', refs: '0,8,0,6,8' },
  'l30-47': { blocks: '4', ways: '2', refs: '0,8,0,6,8' },
  'l30-48': { blocks: '4', ways: '4', refs: '0,8,0,6,8' },
};
export const CT_DEFAULT = 'l30-13';

/* ==== cache-performance (3.4) ==== */

export type PerfMode = 'cpi' | 'amat';

export interface PerfIn {
  mode?: PerfMode;
  base: number;
  /** Instruction (or L1) miss rate in percent. */
  miss: number;
  dmiss?: number;
  mem?: number;
  penalty: number;
  l2hit?: number | null;
  l2miss?: number | null;
  gmiss?: number | null;
  cycle?: number | null;
}

export interface PerfResult {
  mode: PerfMode;
  penaltyCycles: number;
  l2Cycles: number | null;
  /** Misses in the first level per unit (instruction or access), as a fraction. */
  rate: number;
  instrPart: number;
  dataPart: number;
  localL2: number | null;
  globalL2: number | null;
  effectivePenalty: number;
  /** Two levels: rate x L2 time, and rate x local L2 miss rate x memory penalty (the slide's form on L30-55). */
  l2Part: number | null;
  memPart: number | null;
  stall: number;
  result: number;
  ratio: number | null;
  oneLevel: { stall: number; result: number };
}

export type PerfError = 'bothRates' | 'globalAbove' | 'needRate' | 'needL2' | 'percent' | 'cycle';

/**
 * Memory stall cycles, CPI with stalls (L30-30 to L30-34) or average memory
 * access time (L30-56), with one or two cache levels (L30-54 to L30-56):
 *   stall per unit = (miss + mem x dmiss) x effective penalty
 *   effective penalty = penalty, or l2hit + local L2 miss x penalty
 *   result = base + stall per unit
 * With cycle (ns), penalty and l2hit are times in ns, converted to cycles.
 */
export function evaluate(p: PerfIn): PerfResult | { error: PerfError } {
  const mode: PerfMode = p.mode === 'amat' ? 'amat' : 'cpi';
  const dmiss = mode === 'cpi' ? p.dmiss ?? 0 : 0;
  const mem = mode === 'cpi' ? p.mem ?? 0 : 0;
  const has = (v: number | null | undefined): v is number => v !== null && v !== undefined;
  for (const v of [p.miss, dmiss, mem, p.l2miss, p.gmiss]) if (has(v) && (v < 0 || v > 100)) return { error: 'percent' };
  if (has(p.cycle) && p.cycle <= 0) return { error: 'cycle' };
  if (has(p.l2miss) && has(p.gmiss)) return { error: 'bothRates' };
  const two = has(p.l2hit);
  if (two && !has(p.l2miss) && !has(p.gmiss)) return { error: 'needRate' };
  if (!two && (has(p.l2miss) || has(p.gmiss))) return { error: 'needL2' };
  if (has(p.gmiss) && p.gmiss > p.miss) return { error: 'globalAbove' };

  const cyc = has(p.cycle) ? p.cycle : null;
  const penaltyCycles = cyc ? p.penalty / cyc : p.penalty;
  const l2Cycles = two ? (cyc ? (p.l2hit as number) / cyc : (p.l2hit as number)) : null;
  const l1 = p.miss / 100;
  const dataRate = (mem / 100) * (dmiss / 100);
  const rate = l1 + dataRate;
  let localL2: number | null = null;
  let globalL2: number | null = null;
  if (two) {
    localL2 = has(p.l2miss) ? p.l2miss / 100 : l1 > 0 ? (p.gmiss as number) / 100 / l1 : 0;
    globalL2 = has(p.gmiss) ? p.gmiss / 100 : l1 * localL2;
  }
  const effectivePenalty = two ? (l2Cycles as number) + (localL2 as number) * penaltyCycles : penaltyCycles;
  const instrPart = l1 * effectivePenalty;
  const dataPart = dataRate * effectivePenalty;
  const stall = rate * effectivePenalty;
  const result = p.base + stall;
  const oneStall = rate * penaltyCycles;
  return {
    mode,
    penaltyCycles,
    l2Cycles,
    rate,
    instrPart,
    dataPart,
    localL2,
    globalL2,
    effectivePenalty,
    l2Part: two ? rate * (l2Cycles as number) : null,
    memPart: two ? rate * (localL2 as number) * penaltyCycles : null,
    stall,
    result,
    ratio: p.base > 0 ? result / p.base : null,
    oneLevel: { stall: oneStall, result: p.base + oneStall },
  };
}

export const CP_PRESETS: PresetTable = {
  'l30-31': { base: '2', miss: '2', dmiss: '4', mem: '36', penalty: '40' },
  'l30-33': { base: '1', miss: '2', dmiss: '4', mem: '36', penalty: '40' },
  'l30-34': { base: '2', miss: '2', dmiss: '4', mem: '36', penalty: '80' },
  'l30-54': { base: '1', miss: '5', penalty: '200', l2hit: '20', gmiss: '2', cycle: '2' },
  'l30-56': { mode: 'amat', base: '1', miss: '4', l2hit: '10', l2miss: '50', penalty: '100' },
};
export const CP_DEFAULT = 'l30-31';
