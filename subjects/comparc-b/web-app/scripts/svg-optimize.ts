// Lossless-looking size reduction for the diagram SVGs that pdftocairo writes
// (tex/extract_diagrams.py). Applied at build time by vite.config.js to the
// copies that get bundled; the files in web-content/diagrams stay as extracted.
//
//   node scripts/svg-optimize.ts                     sizes before and after, every diagram
//   node scripts/svg-optimize.ts --out /tmp/dir      also write the optimised copies there
//
// What it does (the pdftocairo subset only: svg, defs, g, path, use, clipPath):
//   - path data: coordinates rounded to 2 decimals (3 where a transform scales
//     them up by more than 1.5), rewritten as relative commands (m l h v c z)
//     with implicit repeats and minimal separators; the no-op "M x y" that
//     pdftocairo writes after every Z is dropped
//   - glyphs: identical outlines merged, ids shortened (g0, g1, ...), each glyph a
//     bare <path id> instead of <g id><path/></g>; <use> takes href, not xlink:href
//   - clip paths: identical ones merged, ids shortened (c0, c1, ...)
//   - attributes equal to what the element would inherit anyway are dropped
//     (fill-opacity 1, stroke-opacity 1, fill-rule and clip-rule nonzero,
//     butt caps, miter joins, ...); colours rgb(R%, G%, B%) become #rrggbb
//     (lib/figTone.ts darkSvg() maps both forms)
//   - neighbouring <g> with identical attributes (text runs of one colour) merged
//   - XML declaration and whitespace between tags removed
// Root <svg> width, height and viewBox are kept exactly (lib/content.ts reads them).
//
// Import free on purpose (vite.config.js loads it; node runs it directly).

interface El {
  name: string;
  attrs: [string, string][];
  kids: El[];
}

/* ------------------------------------------------------------- parse */

function parse(src: string): El {
  const root: El = { name: '#root', attrs: [], kids: [] };
  const stack: El[] = [root];
  const re = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+\s*=\s*"[^"]*")*)\s*(\/?)>|<\?[^>]*\?>|<!--[\s\S]*?-->/g;
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(src))) {
    const between = src.slice(last, m.index);
    if (between.trim()) throw new Error(`text content not supported: ${between.trim().slice(0, 40)}`);
    last = re.lastIndex;
    if (!m[2]) continue; // declaration or comment
    if (m[1]) {
      const top = stack.pop();
      if (!top || top.name !== m[2]) throw new Error(`unbalanced </${m[2]}>`);
      continue;
    }
    const attrs: [string, string][] = [];
    for (const a of m[3].matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) attrs.push([a[1], a[2]]);
    const el: El = { name: m[2], attrs, kids: [] };
    stack[stack.length - 1].kids.push(el);
    if (!m[4]) stack.push(el);
  }
  if (src.slice(last).trim()) throw new Error('trailing text after the last tag');
  if (stack.length !== 1) throw new Error('unclosed elements');
  return root;
}

const get = (el: El, k: string) => el.attrs.find((a) => a[0] === k)?.[1];
const del = (el: El, k: string) => {
  el.attrs = el.attrs.filter((a) => a[0] !== k);
};
const set = (el: El, k: string, v: string) => {
  const a = el.attrs.find((x) => x[0] === k);
  if (a) a[1] = v;
  else el.attrs.push([k, v]);
};

function serialize(el: El): string {
  if (el.name === '#root') return el.kids.map(serialize).join('');
  const attrs = el.attrs.map(([k, v]) => ` ${k}="${v}"`).join('');
  return el.kids.length ? `<${el.name}${attrs}>${el.kids.map(serialize).join('')}</${el.name}>` : `<${el.name}${attrs}/>`;
}

/* ------------------------------------------------------------- numbers */

/** Integer k in units of 10^-p as the shortest decimal ("-.25", "3", "12.5"). */
function fmtInt(k: number, p: number): string {
  if (k === 0) return '0';
  const neg = k < 0;
  const abs = Math.abs(k);
  const U = 10 ** p;
  const ip = Math.floor(abs / U);
  let frac = p ? String(abs % U).padStart(p, '0').replace(/0+$/, '') : '';
  const s = (ip ? String(ip) : frac ? '' : '0') + (frac ? '.' + frac : '');
  return (neg ? '-' : '') + s;
}

const fmt = (v: number, p: number) => fmtInt(Math.round(v * 10 ** p), p);

/** Tokens (command letters and numbers) joined with the fewest separators. */
function joinTokens(tokens: string[]): string {
  let out = '';
  let prevNum: string | null = null;
  for (const t of tokens) {
    const isNum = !/^[A-Za-z]$/.test(t);
    if (isNum && prevNum !== null) {
      const needSep = !(t[0] === '-' || (t[0] === '.' && prevNum.includes('.')));
      if (needSep) out += ' ';
    }
    out += t;
    prevNum = isNum ? t : null;
  }
  return out;
}

/* ------------------------------------------------------------- paths */

const PATH_TOKEN = /[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;

/** Rewrite path data with p decimals; returns the input unchanged on anything unexpected. */
export function optimizePath(d: string, p: number): string {
  const raw = d.match(PATH_TOKEN) || [];
  type Cmd = { c: string; n: number[] };
  const cmds: Cmd[] = [];
  for (const t of raw) {
    if (/^[A-Za-z]$/.test(t)) cmds.push({ c: t, n: [] });
    else if (cmds.length) cmds[cmds.length - 1].n.push(parseFloat(t));
    else return d;
  }
  const arity: Record<string, number> = { M: 2, L: 2, C: 6, Z: 0 };
  // split implicit repeats ("L 1 2 3 4") and refuse anything but absolute M L C Z
  const flat: Cmd[] = [];
  for (const cmd of cmds) {
    const a = arity[cmd.c];
    if (a === undefined) return d;
    if (a === 0) {
      if (cmd.n.length) return d;
      flat.push(cmd);
      continue;
    }
    if (!cmd.n.length || cmd.n.length % a) return d;
    for (let i = 0; i < cmd.n.length; i += a) flat.push({ c: i && cmd.c === 'M' ? 'L' : cmd.c, n: cmd.n.slice(i, i + a) });
  }
  const U = 10 ** p;
  const R = (v: number) => Math.round(v * U);
  const tokens: string[] = [];
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let implicit = ''; // the command a bare number list continues
  let prev = '';
  const emit = (letter: string, nums: number[]) => {
    if (letter !== implicit || letter === 'm' || letter === 'z') tokens.push(letter);
    for (const k of nums) tokens.push(fmtInt(k, p));
    implicit = letter === 'm' ? 'l' : letter === 'z' ? '' : letter;
  };
  for (let i = 0; i < flat.length; i++) {
    const { c, n } = flat[i];
    const next = flat[i + 1]?.c;
    if (c === 'M') {
      const X = R(n[0]);
      const Y = R(n[1]);
      // a moveto with nothing drawn after it is a no-op
      if (next === undefined || next === 'M') {
        prev = c;
        continue;
      }
      // after Z the next subpath starts at the start point anyway
      if (prev === 'Z' && X === sx && Y === sy && tokens.length) {
        cx = sx;
        cy = sy;
        prev = c;
        continue;
      }
      emit('m', [X - cx, Y - cy]);
      cx = sx = X;
      cy = sy = Y;
    } else if (c === 'L') {
      const X = R(n[0]);
      const Y = R(n[1]);
      if (Y === cy && X !== cx) emit('h', [X - cx]);
      else if (X === cx && Y !== cy) emit('v', [Y - cy]);
      else emit('l', [X - cx, Y - cy]);
      cx = X;
      cy = Y;
    } else if (c === 'C') {
      const v = n.map(R);
      emit('c', [v[0] - cx, v[1] - cy, v[2] - cx, v[3] - cy, v[4] - cx, v[5] - cy]);
      cx = v[4];
      cy = v[5];
    } else {
      emit('z', []);
      cx = sx;
      cy = sy;
    }
    prev = c;
  }
  return joinTokens(tokens);
}

/* ------------------------------------------------------------- attributes */

// Presentation attributes the elements here may carry, with their initial
// values. All of them inherit.
const INITIAL: Record<string, string> = {
  'fill-opacity': '1',
  'stroke-opacity': '1',
  'fill-rule': 'nonzero',
  'clip-rule': 'nonzero',
  'stroke-linecap': 'butt',
  'stroke-linejoin': 'miter',
  'stroke-miterlimit': '4',
  'stroke-dasharray': 'none',
  'stroke-width': '1',
  fill: 'rgb(0%, 0%, 0%)',
  stroke: 'none',
};

const RGB_PCT = /^rgb\(\s*([\d.]+)%\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)$/;

function colour(v: string): string {
  const m = RGB_PCT.exec(v);
  if (!m) return v;
  const h = (x: string) =>
    Math.max(0, Math.min(255, Math.round((parseFloat(x) / 100) * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${h(m[1])}${h(m[2])}${h(m[3])}`;
}

function parseMatrix(t: string): number[] | null {
  const m = /^\s*matrix\(([^)]*)\)\s*$/.exec(t);
  if (!m) return null;
  const n = m[1].split(/[\s,]+/).filter(Boolean).map(Number);
  return n.length === 6 && n.every(Number.isFinite) ? n : null;
}

const numList = (v: string, p: number) =>
  v
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((x) => fmt(parseFloat(x), p))
    .join(' ');

/* ------------------------------------------------------------- main */

export function optimizeSvg(src: string): string {
  const root = parse(src);
  const svg = root.kids.find((k) => k.name === 'svg');
  if (!svg) throw new Error('no <svg> element');

  // 1. glyphs and clip paths: optimise, merge duplicates, shorten ids
  const rename = new Map<string, string>();
  const glyphByKey = new Map<string, string>();
  const clipByKey = new Map<string, string>();
  for (const defs of svg.kids.filter((k) => k.name === 'defs')) {
    const out: El[] = [];
    const visit = (list: El[], into: El[]) => {
      for (const el of list) {
        const id = get(el, 'id');
        if (el.name === 'g' && !id && el.attrs.length === 0) {
          visit(el.kids, into); // anonymous wrapper (pdftocairo's <defs><g>)
          continue;
        }
        if (el.name === 'g' && id && el.attrs.length === 1 && el.kids.length <= 1 && (el.kids.length === 0 || (el.kids[0].name === 'path' && el.kids[0].attrs.every(([k]) => k === 'd') && !el.kids[0].kids.length))) {
          const d = el.kids.length ? optimizePath(get(el.kids[0], 'd') || '', 2) : '';
          const key = 'g|' + d;
          let nid = glyphByKey.get(key);
          if (!nid) {
            nid = `g${glyphByKey.size}`;
            glyphByKey.set(key, nid);
            into.push({ name: 'path', attrs: d ? [['id', nid], ['d', d]] : [['id', nid]], kids: [] });
          }
          rename.set(id, nid);
          continue;
        }
        if (el.name === 'clipPath' && id) {
          optimizeTree(el, {}, 1);
          del(el, 'id');
          const key = 'c|' + serialize({ ...el, attrs: el.attrs.filter(([k]) => k !== 'id') });
          let nid = clipByKey.get(key);
          if (!nid) {
            nid = `c${clipByKey.size}`;
            clipByKey.set(key, nid);
            el.attrs.unshift(['id', nid]);
            into.push(el);
          }
          rename.set(id, nid);
          continue;
        }
        if (id) {
          // anything else with an id: keep as is (not produced by pdftocairo today)
          into.push(el);
          continue;
        }
        into.push(el);
      }
    };
    visit(defs.kids, out);
    defs.kids = out;
  }

  // 2. everything outside defs
  for (const el of svg.kids) if (el.name !== 'defs') optimizeTree(el, {}, 1);

  // 3. references
  const refFix = (el: El) => {
    for (const a of el.attrs) {
      if (a[0] === 'xlink:href' || a[0] === 'href') {
        const id = a[1].replace(/^#/, '');
        a[0] = 'href';
        a[1] = '#' + (rename.get(id) ?? id);
      } else if (a[1].includes('url(#')) {
        a[1] = a[1].replace(/url\(#([^)]+)\)/g, (_m, id) => `url(#${rename.get(id) ?? id})`);
      }
    }
    el.kids.forEach(refFix);
  };
  svg.kids.forEach(refFix);
  if (!/xlink:/.test(serialize({ ...svg, attrs: [] }))) del(svg, 'xmlns:xlink');
  svg.kids = svg.kids.filter((k) => !(k.name === 'defs' && !k.kids.length));

  return serialize(svg);
}

/**
 * Optimise one element and its children. inherited: the presentation values
 * the element inherits; scale: how much the ancestors' transforms magnify.
 */
function optimizeTree(el: El, inherited: Record<string, string>, scale: number): void {
  let s = scale;
  const t = get(el, 'transform');
  if (t !== undefined) {
    const m = parseMatrix(t);
    if (m) {
      s *= Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
      set(el, 'transform', `matrix(${m.slice(0, 4).map((v) => fmt(v, 6)).join(' ')} ${m.slice(4).map((v) => fmt(v, 3)).join(' ')})`);
    } else s = Infinity; // unknown transform: keep full precision below
  }
  const p = s === Infinity ? 6 : s > 1.5 ? 3 : 2;
  const mine: Record<string, string> = { ...inherited };
  for (const a of el.attrs) {
    const [k] = a;
    if (k === 'fill' || k === 'stroke') a[1] = colour(a[1]);
    else if (k === 'stroke-width' || k === 'stroke-miterlimit') a[1] = fmt(parseFloat(a[1]), 3);
    else if (k === 'stroke-dasharray' && a[1] !== 'none') a[1] = numList(a[1], 3);
    else if (k === 'stroke-dashoffset') a[1] = fmt(parseFloat(a[1]), 3);
    else if ((k === 'x' || k === 'y') && el.name === 'use') a[1] = fmt(parseFloat(a[1]), p);
    else if (k === 'd' && el.name === 'path') a[1] = optimizePath(a[1], p);
  }
  // drop presentation attributes that equal what is inherited anyway
  el.attrs = el.attrs.filter(([k, v]) => {
    if (!(k in INITIAL)) return true;
    const current = inherited[k] ?? colourIfColour(k, INITIAL[k]);
    if (v === current) return false;
    mine[k] = v;
    return true;
  });
  for (const kid of el.kids) optimizeTree(kid, mine, s);
  // merge neighbouring groups that carry identical attributes
  const merged: El[] = [];
  for (const kid of el.kids) {
    const prev = merged[merged.length - 1];
    if (prev && kid.name === 'g' && prev.name === 'g' && sameAttrs(prev, kid) && !get(kid, 'id') && !get(kid, 'opacity') && !get(kid, 'mask') && !get(kid, 'filter')) {
      prev.kids.push(...kid.kids);
    } else merged.push(kid);
  }
  el.kids = merged;
}

const colourIfColour = (k: string, v: string) => (k === 'fill' || k === 'stroke' ? colour(v) : v);

function sameAttrs(a: El, b: El): boolean {
  if (a.attrs.length !== b.attrs.length) return false;
  const key = (e: El) =>
    e.attrs
      .map(([k, v]) => `${k}=${v}`)
      .sort()
      .join('\n');
  return key(a) === key(b);
}

/* ------------------------------------------------------------- CLI */

if (typeof process !== 'undefined' && process.argv[1] && (import.meta as { filename?: string }).filename === process.argv[1]) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  // the content folder of the active project (NOTES_CONTENT overrides it)
  const { loadProject } = await import('./project-env.ts');
  const content = (await loadProject()).content;
  const dir = path.join(content, 'diagrams');
  const oi = process.argv.indexOf('--out');
  const out = oi > 0 ? process.argv[oi + 1] : null;
  if (out) fs.mkdirSync(out, { recursive: true });
  let before = 0;
  let after = 0;
  const rows: [string, number, number][] = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.svg')).sort()) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const opt = optimizeSvg(src);
    before += Buffer.byteLength(src);
    after += Buffer.byteLength(opt);
    rows.push([f, Buffer.byteLength(src), Buffer.byteLength(opt)]);
    if (out) fs.writeFileSync(path.join(out, f), opt);
  }
  rows.sort((a, b) => b[1] - a[1]);
  for (const [f, b, a] of rows.slice(0, 10)) console.log(`${f.padEnd(34)} ${String(b).padStart(8)} -> ${String(a).padStart(7)}`);
  console.log(`${rows.length} diagrams: ${before} -> ${after} bytes (${((100 * after) / before).toFixed(1)} percent)`);
}
