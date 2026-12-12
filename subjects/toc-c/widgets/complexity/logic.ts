// Pure logic of the sat-clique widget (no React), so logic.check.ts can test
// it with plain node. The reduction 3SAT to Clique of CX2-12: one vertex per
// literal occurrence, an edge between two vertices of different clauses unless
// one literal is the negation of the other, k = the number of clauses.
// (CX2-12 prints the edge rule as "l_ij is not equal to l_i'j'"; the rule the
// proof on CX2-13 needs, and the one used here, is "l_ij is not the negation
// of l_i'j'": equal literals in different clauses are joined.)

export interface Lit {
  v: number; // variable index, 1 for x1
  neg: boolean;
}

export interface Formula {
  clauses: Lit[][];
  /** number of variables: the largest index used */
  n: number;
}

export interface Vertex {
  id: number;
  clause: number; // 0 based
  pos: number; // 0 based place in the clause
  lit: Lit;
}

export const MAX_CLAUSES = 6;
export const MAX_LITS = 3;
export const MAX_VARS = 8;

// CX2-13: (x1 or not x2 or x3) and (not x1 or x3 or not x4) and (x2 or not x3 or x4)
export const PRESETS: Record<string, { formula: string; assign: string }> = {
  'cx2-13': { formula: 'x1,~x2,x3;~x1,x3,~x4;x2,~x3,x4', assign: '0000' },
};
export const DEFAULT_PRESET = 'cx2-13';

export type ParseError =
  | { kind: 'empty' }
  | { kind: 'literal'; text: string }
  | { kind: 'clauses'; max: number }
  | { kind: 'lits'; clause: number; max: number }
  | { kind: 'vars'; max: number };

/** "x1,~x2,x3;~x1,x3,~x4" to clauses; spaces are ignored, "¬" and "!" also negate. */
export function parseFormula(text: string): { ok: true; f: Formula } | { ok: false; err: ParseError } {
  const t = String(text).replace(/\s+/g, '').replace(/[¬!]/g, '~').replace(/X/g, 'x');
  if (!t) return { ok: false, err: { kind: 'empty' } };
  const parts = t.split(';').filter((c) => c !== '');
  if (parts.length === 0) return { ok: false, err: { kind: 'empty' } };
  if (parts.length > MAX_CLAUSES) return { ok: false, err: { kind: 'clauses', max: MAX_CLAUSES } };
  const clauses: Lit[][] = [];
  let n = 0;
  for (let i = 0; i < parts.length; i++) {
    const lits = parts[i].split(',').filter((l) => l !== '');
    if (lits.length === 0) return { ok: false, err: { kind: 'empty' } };
    if (lits.length > MAX_LITS) return { ok: false, err: { kind: 'lits', clause: i + 1, max: MAX_LITS } };
    const c: Lit[] = [];
    for (const l of lits) {
      const m = /^(~?)x([1-9]\d*)$/.exec(l);
      if (!m) return { ok: false, err: { kind: 'literal', text: l } };
      const v = Number(m[2]);
      if (v > MAX_VARS) return { ok: false, err: { kind: 'vars', max: MAX_VARS } };
      n = Math.max(n, v);
      c.push({ v, neg: m[1] === '~' });
    }
    clauses.push(c);
  }
  return { ok: true, f: { clauses, n } };
}

/** The formula back in key form, "x1,~x2,x3;...". */
export function formulaKey(f: Formula): string {
  return f.clauses.map((c) => c.map((l) => `${l.neg ? '~' : ''}x${l.v}`).join(',')).join(';');
}

/** Assignment bits for n variables: missing bits are 0, extra bits dropped, other characters read as 0. */
export function parseAssign(bits: string | undefined, n: number): boolean[] {
  const b = String(bits ?? '');
  const out: boolean[] = [];
  for (let i = 0; i < n; i++) out.push(b[i] === '1');
  return out;
}

export function assignKey(a: boolean[]): string {
  return a.map((x) => (x ? '1' : '0')).join('');
}

export function litValue(l: Lit, a: boolean[]): boolean {
  const x = !!a[l.v - 1];
  return l.neg ? !x : x;
}

export function complementary(a: Lit, b: Lit): boolean {
  return a.v === b.v && a.neg !== b.neg;
}

export function vertices(f: Formula): Vertex[] {
  const out: Vertex[] = [];
  f.clauses.forEach((c, i) => c.forEach((lit, j) => out.push({ id: out.length, clause: i, pos: j, lit })));
  return out;
}

/** Edges of the reduction: different clauses, not complementary. Pairs of vertex ids, a < b. */
export function edges(vs: Vertex[]): [number, number][] {
  const out: [number, number][] = [];
  for (let a = 0; a < vs.length; a++)
    for (let b = a + 1; b < vs.length; b++)
      if (vs[a].clause !== vs[b].clause && !complementary(vs[a].lit, vs[b].lit)) out.push([a, b]);
  return out;
}

export interface Evaluation {
  /** per clause: the true literal positions */
  trueLits: number[][];
  /** first clause with no true literal, or -1 */
  falseClause: number;
  /** all clauses with no true literal */
  falseClauses: number[];
  /** when every clause is true: the first true vertex of each clause */
  clique: number[] | null;
}

export function evaluate(f: Formula, vs: Vertex[], a: boolean[]): Evaluation {
  const trueLits = f.clauses.map((c) => c.map((l, j) => (litValue(l, a) ? j : -1)).filter((j) => j >= 0));
  const falseClauses = trueLits.map((t, i) => (t.length === 0 ? i : -1)).filter((i) => i >= 0);
  let clique: number[] | null = null;
  if (falseClauses.length === 0) {
    clique = trueLits.map((t, i) => vs.find((v) => v.clause === i && v.pos === t[0])!.id);
  }
  return { trueLits, falseClause: falseClauses.length ? falseClauses[0] : -1, falseClauses, clique };
}

/** Is every pair of the given vertices joined by an edge? */
export function isClique(ids: number[], es: [number, number][]): boolean {
  const set = new Set(es.map(([a, b]) => `${a}-${b}`));
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const [a, b] = ids[i] < ids[j] ? [ids[i], ids[j]] : [ids[j], ids[i]];
      if (!set.has(`${a}-${b}`)) return false;
    }
  return true;
}

/** Is there a clique of size m? Brute force over one vertex per clause (the graph has no edge inside a clause). */
export function hasCliqueOfSizeM(f: Formula, vs: Vertex[], es: [number, number][]): boolean {
  const groups = f.clauses.map((_, i) => vs.filter((v) => v.clause === i).map((v) => v.id));
  const pick: number[] = [];
  const go = (i: number): boolean => {
    if (i === groups.length) return isClique(pick, es);
    for (const id of groups[i]) {
      pick.push(id);
      if (isClique(pick, es) && go(i + 1)) return true;
      pick.pop();
    }
    return false;
  };
  return go(0);
}

/** Every satisfying assignment, as bit strings. */
export function satisfying(f: Formula): string[] {
  const out: string[] = [];
  for (let mask = 0; mask < 1 << f.n; mask++) {
    const a: boolean[] = [];
    for (let i = 0; i < f.n; i++) a.push(((mask >> (f.n - 1 - i)) & 1) === 1);
    if (f.clauses.every((c) => c.some((l) => litValue(l, a)))) out.push(assignKey(a));
  }
  return out;
}

/** "x1", "¬x2" for display. */
export function litText(l: Lit): string {
  return `${l.neg ? '¬' : ''}x${l.v}`;
}

/* ==== layout ==== */

export interface Point {
  x: number;
  y: number;
}

/**
 * Vertex positions: the clause groups sit on a circle around the centre, and
 * the vertices of a group on a short line square to the radius, so every edge
 * between two groups crosses the middle and the groups stay apart.
 */
export function layout(vs: Vertex[], m: number, w: number, h: number, r: number): Point[] {
  const gap = r * 2.6;
  return vs.map((v) => {
    const size = vs.filter((u) => u.clause === v.clause).length;
    const g = groupFrame(v.clause, m, w, h, r);
    const off = (v.pos - (size - 1) / 2) * gap;
    // along the tangent
    return { x: g.x - Math.sin(g.ang) * off, y: g.y + Math.cos(g.ang) * off };
  });
}

/** Drawing size for a container width and m clauses: square when many clauses meet a narrow screen. */
export function drawSize(width: number, m: number): { w: number; h: number; r: number } {
  const w = Math.max(280, Math.min(560, Math.round(width)));
  const r = w < 400 ? 14 : 17;
  const h = Math.round(w * (m >= 5 && w < 420 ? 1 : 0.8));
  return { w, h, r };
}

/** Centre and angle (radians, from the centre of the drawing) of clause group i of m. */
export function groupFrame(i: number, m: number, w: number, h: number, r: number): { x: number; y: number; ang: number; R: number } {
  const cx = w / 2;
  const cy = h / 2;
  const R = m === 1 ? 0 : Math.min(w, h) / 2 - r * 2.6;
  const ang = -Math.PI / 2 + (2 * Math.PI * i) / m + (m === 2 ? Math.PI / 2 : 0);
  return { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang), ang, R };
}
