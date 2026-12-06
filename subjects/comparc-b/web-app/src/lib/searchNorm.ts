// Search text normalising (UX round 1). Pure functions, no imports, so plain
// `node` can run the self-check (searchNorm.check.ts).
//
// normSearch() is applied to both sides of a search, the index text
// (searchIndex.ts, every entry's `lower`) and the query (Search.tsx), so the
// symbols a reader sees in the notes, the ASCII they would type and the TeX
// they might paste all meet in one form:
//
//   x * × ⋅ · \times \cdot     ->  *        (x only as an operator: "IC x CPI", "4x10")
//   / ÷ \div                   ->  /
//   <= ≤ \le \leq              ->  <=       (and >= ≥ \ge \geq, != ≠ \ne \neq)
//   α \alpha alpha             ->  alpha    (every Greek letter by its name)
//   CPI_{i} CPIᵢ CPI_i         ->  cpi_i    (braces and dollar signs dropped)
//   "IC × CPI" "IC×CPI"        ->  ic*cpi   (no spaces around operators)
//
// Lecture numbers: lectureNumbers() reads the numbers a lecture group's label
// covers ("Lectures 18 to 20" is 18, 19 and 20), lectureAliases() spells the
// ways a student writes them, and lectureQuery() / rangeQuery() recognise a
// query that names a lecture ("Lecture 19", "L19", "lec 19") or a range
// ("18 to 20").

const GREEK_CHARS: Record<string, string> = {
  α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ϵ: 'epsilon', ζ: 'zeta', η: 'eta', θ: 'theta', ϑ: 'theta',
  ι: 'iota', κ: 'kappa', λ: 'lambda', μ: 'mu', µ: 'mu', ν: 'nu', ξ: 'xi', π: 'pi', ρ: 'rho', σ: 'sigma', ς: 'sigma',
  τ: 'tau', υ: 'upsilon', φ: 'phi', ϕ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega',
};
// TeX variants that name the same letter
const GREEK_VARIANTS: Record<string, string> = { varepsilon: 'epsilon', vartheta: 'theta', varphi: 'phi', varpi: 'pi', varrho: 'rho', varsigma: 'sigma' };

const SUB_CHARS: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  'ᵢ': 'i', 'ⱼ': 'j', 'ₙ': 'n', 'ₓ': 'x', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₖ': 'k', 'ₘ': 'm', 'ₚ': 'p', 'ₜ': 't',
};
const SUP_CHARS: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n', 'ⁱ': 'i',
};

const OPS = '*/=+\\-<>!^_()';
const SPACE_AROUND_OPS = new RegExp(`\\s*([${OPS}])\\s*`, 'g');

/** The form both the search index and the query are matched in (lower case). */
export function normSearch(input: string): string {
  let s = input.toLowerCase();
  // TeX the reader may paste
  const wrap = (x: string) => (/^[\w.,']+$/.test(x.trim()) ? x.trim() : `(${x.trim()})`); // as searchIndex.ts cleanMath
  s = s
    .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) => ` ${wrap(a)} / ${wrap(b)} `)
    .replace(/\\(text|textrm|textbf|textit|texttt|mathrm|mathbf|mathit|mathsf|mathtt|operatorname|boldsymbol|bm)(?![a-z])/g, '')
    .replace(/\\(times|cdot|ast)(?![a-z])/g, ' * ')
    .replace(/\\div(?![a-z])/g, ' / ')
    .replace(/\\(leq|le)(?![a-z])/g, ' <= ')
    .replace(/\\(geq|ge)(?![a-z])/g, ' >= ')
    .replace(/\\(neq|ne)(?![a-z])/g, ' != ')
    .replace(/\\(left|right)(?![a-z])/g, '')
    .replace(/\\([a-z]+)/g, ' $1 ')
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/[{}$\\]/g, '');
  // Unicode symbols
  s = s
    .replace(/[×✕✖⋅∗·]/g, ' * ')
    .replace(/[÷∕]/g, ' / ')
    .replace(/[≤⩽]/g, ' <= ')
    .replace(/[≥⩾]/g, ' >= ')
    .replace(/≠/g, ' != ')
    .replace(/[\u2212\u2013\u2014]/g, '-'); // minus sign and the long dashes a phone or a slide label may give
  s = s.replace(/[₀-₉ᵢⱼₙₓₐₑₒₖₘₚₜ]+/g, (m) => '_' + Array.from(m, (c) => SUB_CHARS[c] || c).join(''));
  s = s.replace(/[⁰-⁹¹²³ⁿⁱ]+/g, (m) => '^' + Array.from(m, (c) => SUP_CHARS[c] || c).join(''));
  s = s.replace(/[α-ωϵϑµϕς]/g, (c) => (GREEK_CHARS[c] ? ` ${GREEK_CHARS[c]} ` : c));
  s = s.replace(/\b(varepsilon|vartheta|varphi|varpi|varrho|varsigma)\b/g, (m) => GREEK_VARIANTS[m]);
  // "x" as the multiplication sign: on its own between spaces or brackets
  // ("IC x CPI", "2 x (3)"), or between digits ("4x10", but not hex "0x1f")
  s = s.replace(/(^|[\s)])x(?=[\s(]|$)/g, '$1*');
  s = s.replace(/(\d)x(?=\d)/g, (m: string, d: string, off: number, all: string) =>
    d === '0' && (off === 0 || !/[\d.]/.test(all[off - 1])) ? m : `${d}*`,
  );
  // no spaces around operators, single spaces elsewhere
  s = s.replace(SPACE_AROUND_OPS, '$1').replace(/\s+/g, ' ').trim();
  return s;
}

/** True when a short query is mostly symbols: a formula is the likely target. */
export function isSymbolic(q: string): boolean {
  const n = normSearch(q);
  return n.length > 0 && n.length <= 32 && /[*/=<>^_!]/.test(n);
}

// Lecture numbers

/** The lecture numbers a group label covers: "Lectures 18 to 20" -> 18, 19, 20; "Lectures 7 and 8" -> 7, 8; none written -> [n]. */
export function lectureNumbers(label: string, n?: number): number[] {
  const r = /(\d{1,3})\s*(?:to|-|\u2013|through)\s*(\d{1,3})/i.exec(label);
  if (r) {
    const a = parseInt(r[1], 10);
    const b = parseInt(r[2], 10);
    if (b >= a && b - a < 100) return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }
  const all = (label.match(/\d{1,3}/g) || []).map((x) => parseInt(x, 10));
  if (all.length) return Array.from(new Set(all));
  return typeof n === 'number' ? [n] : [];
}

/** The ways a student names the lectures of one group, as search text (lower case). */
export function lectureAliases(label: string, nums: number[]): string {
  const out = new Set<string>([label.toLowerCase()]);
  for (const k of nums) {
    out.add(`lecture ${k}`);
    out.add(`lectures ${k}`);
    out.add(`lec ${k}`);
    out.add(`l${k}`);
  }
  if (nums.length > 1) {
    const a = nums[0];
    const b = nums[nums.length - 1];
    out.add(`${a} to ${b}`);
    out.add(`${a}-${b}`);
    if (nums.length === 2) out.add(`${a} and ${b}`);
  }
  return Array.from(out).join(' ; ');
}

/** A query that names one lecture: "lecture 19", "lectures 19", "lec 19", "lec. 19", "l19", "l 19" -> 19. */
export function lectureQuery(q: string): number | null {
  const m = /^(?:lectures?|lec\.?|l)\s*(\d{1,3})$/i.exec(q.trim());
  return m ? parseInt(m[1], 10) : null;
}

/** A query that names a range of lectures: "18 to 20", "18-20", "lectures 18 to 20", "l18 to 20" -> [18, 20]. */
export function rangeQuery(q: string): [number, number] | null {
  const m = /^(?:lectures?|lec\.?|l)?\s*(\d{1,3})\s*(?:to|-|and)\s*(?:l|lec\.?)?\s*(\d{1,3})$/i.exec(q.trim());
  if (!m) return null;
  const a = parseInt(m[1], 10);
  const b = parseInt(m[2], 10);
  return b >= a ? [a, b] : null;
}

// Slide aliases (UX round 3)

const reEsc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A query that names a lecture slide: "L1 8", "L1-8", "L1:8", "L1 slide 8",
 * "l1\u20138" (a long dash) and the compact "L18" (lecture ids from the
 * config). `sep` says whether the lecture id and the number were written
 * apart: a separated form always means a slide, while the compact form may
 * also name a lecture ("L18" is Lecture 18 when such a lecture exists).
 */
export function slideQuery(q: string, ids: string[]): { id: string; n: number; sep: boolean } | null {
  if (!ids.length) return null;
  const s = q.trim().toLowerCase().replace(/[\u2212\u2013\u2014]/g, '-');
  const alt = ids
    .map((x) => x.toLowerCase())
    .sort((a, b) => b.length - a.length)
    .map(reEsc)
    .join('|');
  const m = new RegExp(`^(${alt})(\\s*[-:.]\\s*|\\s+|\\s*slide\\s*)?(?:slide\\s*)?(\\d{1,3})$`).exec(s);
  if (!m) return null;
  const id = ids.find((x) => x.toLowerCase() === m[1]) || m[1];
  return { id, n: parseInt(m[3], 10), sep: !!m[2] };
}

/**
 * The lecture groups that hold lectures a to b, best first (UX round 4): a
 * group that starts at a (for "Lecture 25" with groups "21 to 25" and "25 to
 * 27", the one about Lecture 25 is "25 to 27"), then a group of exactly that
 * one lecture, then the others in page order. Returns indices into `groups`.
 */
export function rankGroups(groups: { nums: number[] }[], a: number, b: number = a): number[] {
  const hits = groups.map((g, i) => ({ g, i })).filter(({ g }) => g.nums.some((n) => n >= a && n <= b));
  const rank = (g: { nums: number[] }) => (g.nums[0] === a ? 0 : g.nums.length === 1 ? 1 : 2);
  return hits.sort((x, y) => rank(x.g) - rank(y.g) || x.i - y.i).map((h) => h.i);
}
