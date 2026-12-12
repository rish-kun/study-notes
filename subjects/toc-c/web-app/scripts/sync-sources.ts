// Builds this project's content from copies of other notes projects, as
// listed in config.merge (projects/types.ts, MergeConfig), and applies the id
// renames the plan asks for. Plain node, no installs. Optional: only projects
// with config.merge use it.
//
//   node web-app/scripts/sync-sources.ts           copy everything, rename, verify, write the lock file
//   node web-app/scripts/sync-sources.ts --check   compare the sources with the lock file; copy nothing
//
// Then rebuild and check: node web-app/scripts/publish.ts --dry-run
//
// What it copies (the source projects are only read, never written): for each
// source, <dir>/web-content/<from>.md to web-content/<to>.md, every
// diagrams/*.svg (renamed with their ids where the part is renamed), a merged
// diagrams/index.json, every slides/*.webp, a merged slides/index.json and
// slides/notes.json.
//
// Renames (mechanical, no wording changes), for a part with
// rename: { prefix, local }: every explicit id, diagram id (and SVG file name)
// and question id of that file gets `prefix`, after dropping a leading match
// of `local` (a regex source, for example "^p1-"); so with prefix "p8-" and
// local "^p1-", "p1-x" and "x" both become "p8-x". Every reference follows:
// {#id}, ":::diagram id", ](#id), ](#fig:id), ](#q:id), {{fig:id}}, {{q:id}}
// and the "Defined at" cell of the :::terms rows. A "#", "##" or "###"
// heading without an id gets one (its automatic slug with the prefix), so
// every heading follows the P2 rule of the checker; links to its old
// automatic id follow too. Slide keys, "#try:" and "#slide:" links are
// unchanged. A source whose parts are all renamed has its diagram files
// renamed too; mixing renamed and plain parts in one source is refused.
//
// The run fails (exit 1, nothing half written is left in place of a good
// copy: everything is staged in /tmp/<tmpPrefix>-sync-* first) when a new id
// is defined twice across the files or a link does not resolve.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { slugify } from '../src/lib/parser.ts';
import project, { projectEnv as ENV } from './active-project.ts';

const WEB_APP = ENV.webApp;
const ROOT = ENV.root;
const CONTENT = ENV.content;
const CHECK_ONLY = process.argv.includes('--check');
const MERGE = project.merge;
if (!MERGE || !MERGE.sources?.length) {
  console.log(`sync-sources: project ${project.id} has no config.merge; nothing to do`);
  process.exit(0);
}
if (project.readOnlyContent && !CHECK_ONLY) {
  console.log(`FAIL  project ${project.id} sets readOnlyContent: sync-sources would write into ${CONTENT}; use --check, or a config whose content folder is a copy`);
  process.exit(1);
}
const LOCK = path.resolve(ENV.configDir, MERGE.lock || path.join(ROOT, 'sources.lock.json'));
const APP_BASE = MERGE.appBase ? path.resolve(ENV.configDir, MERGE.appBase) : '';
// Paths in the lock file and the messages: relative to the folder that holds the sources.
const BASE = path.dirname(path.resolve(ENV.configDir, MERGE.sources[0].dir));
const relBase = (p: string) => path.relative(BASE, p);

interface PartMap {
  from: string; // part file in the source project
  to: string; // part file here
  rename?: { prefix: string; local: RegExp };
}
interface Source {
  dir: string; // absolute source project folder
  name: string; // its folder name, for messages
  parts: PartMap[];
}

export const SOURCES: Source[] = MERGE.sources.map((src) => {
  const dir = path.resolve(ENV.configDir, src.dir);
  return {
    dir,
    name: path.basename(dir),
    parts: src.parts.map((p) => ({
      from: p.from,
      to: p.to,
      ...(p.rename ? { rename: { prefix: p.rename.prefix, local: new RegExp(p.rename.local || '^(?!)') } } : {}),
    })),
  };
});
for (const s of SOURCES) {
  const r = s.parts.filter((p) => p.rename).length;
  if (r && r !== s.parts.length) {
    console.log(`FAIL  merge source ${s.name}: rename every part of a source or none (its diagram files are shared)`);
    process.exit(1);
  }
}

const sha = (buf: Buffer | string) => createHash('sha256').update(buf).digest('hex');
const die = (msg: string): never => {
  console.log(`FAIL  ${msg}`);
  process.exit(1);
};

/* ------------------------------------------------------------ source files */

// Every file this script reads (absolute), in a stable order.
function sourceFiles(): string[] {
  const out: string[] = [];
  for (const s of SOURCES) {
    const wc = path.join(s.dir, 'web-content');
    for (const p of s.parts) out.push(path.join(wc, `${p.from}.md`));
    for (const sub of ['diagrams', 'slides']) {
      const d = path.join(wc, sub);
      if (!fs.existsSync(d)) continue;
      for (const f of fs.readdirSync(d).sort()) {
        if (/\.(svg|webp|json)$/.test(f)) out.push(path.join(wc, sub, f));
      }
    }
  }
  return out;
}

function checksums(): Record<string, string> {
  const m: Record<string, string> = {};
  for (const f of sourceFiles()) m[relBase(f)] = sha(fs.readFileSync(f));
  return m;
}

if (CHECK_ONLY) {
  if (!fs.existsSync(LOCK)) die(`no ${LOCK}; run without --check first`);
  const lock = JSON.parse(fs.readFileSync(LOCK, 'utf8'));
  const old: Record<string, string> = lock.files || {};
  const now = checksums();
  const changed = Object.keys(now).filter((f) => old[f] && old[f] !== now[f]);
  const added = Object.keys(now).filter((f) => !old[f]);
  const removed = Object.keys(old).filter((f) => !now[f]);
  for (const f of changed) console.log(`changed ${f}`);
  for (const f of added) console.log(`added   ${f}`);
  for (const f of removed) console.log(`removed ${f}`);
  const n = changed.length + added.length + removed.length;
  // App code (optional, merge.appBase): list the files of this app that
  // differ from the app it was copied from, apart from merge.appOwn, so a
  // later fix there is not missed. Ported by hand (a note, not a failure).
  const drift = APP_BASE ? appDrift(lock.appBase || {}) : [];
  for (const f of drift) console.log(`app     ${f} differs from ${relBase(path.join(APP_BASE, f))}`);
  const appNote = drift.length ? `; ${drift.length} app file(s) differ from ${relBase(APP_BASE)} (port by hand)` : '';
  console.log(
    n
      ? `sync-sources --check: ${n} source file(s) differ from the copy of ${lock.synced}; run sync-sources.ts${appNote}`
      : `sync-sources --check: the copy of ${lock.synced} is current (${Object.keys(now).length} files)${appNote}`,
  );
  process.exit(n ? 1 : 0);
}

// Files of this app that differ from merge.appBase on purpose. The lock keeps
// the checksum of the base app's version of each, so a later change there
// shows up in --check too.
function appOwn(): Set<string> {
  return new Set(MERGE!.appOwn || []);
}
function appBaseSums(): Record<string, string> {
  const m: Record<string, string> = {};
  if (!APP_BASE) return m;
  for (const f of appOwn()) {
    const b = path.join(APP_BASE, f);
    if (fs.existsSync(b)) m[f] = sha(fs.readFileSync(b));
  }
  return m;
}

function appDrift(lockBase: Record<string, string> = {}): string[] {
  const APP_OWN = appOwn();
  const list = (root: string): string[] => {
    const out: string[] = [];
    const walk = (rel: string) => {
      const abs = path.join(root, rel);
      if (!fs.existsSync(abs)) return;
      if (fs.statSync(abs).isDirectory()) for (const e of fs.readdirSync(abs)) walk(rel ? `${rel}/${e}` : e);
      else out.push(rel);
    };
    for (const top of ['src', 'scripts', 'projects', 'index.html', 'vite.config.js', 'project.config.ts', 'package.json']) walk(top);
    return out;
  };
  const mine = new Set(list(WEB_APP));
  const theirs = new Set(list(APP_BASE));
  const out: string[] = [];
  const now = appBaseSums();
  for (const f of new Set([...mine, ...theirs])) {
    if (APP_OWN.has(f)) {
      if (lockBase[f] && now[f] && lockBase[f] !== now[f]) out.push(`${f} (changed in the base app since the last sync; merge by hand)`);
      continue;
    }
    const a = path.join(WEB_APP, f);
    const b = path.join(APP_BASE, f);
    if (!fs.existsSync(a) || !fs.existsSync(b) || !fs.readFileSync(a).equals(fs.readFileSync(b))) out.push(f);
  }
  return out.sort();
}

/* ------------------------------------------------------------ id renames */

const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_HEADING = /^(\s{0,3})(#{1,3})\s+(.+?)\s*$/;
const RE_ANCHOR_END = /\s*\{#([a-z][a-z0-9-]*)\}\s*$/;
const RE_DIAGRAM = /^(\s{0,3}:::+\s*(?:diagram|figure|fig)\s+)([a-z0-9][a-z0-9-]*)/i;

// Lines outside fenced code blocks, as [index, line] pairs.
function proseLines(lines: string[]): number[] {
  const out: number[] = [];
  let fence = '';
  lines.forEach((l, i) => {
    const fm = RE_FENCE.exec(l);
    if (fence) {
      if (l.trim().startsWith(fence)) fence = '';
      return;
    }
    if (fm) {
      fence = fm[1].slice(0, 3);
      return;
    }
    out.push(i);
  });
  return out;
}

// Heading text without the trailing {#id} and {slides:...} marks, as the
// parser slugs it (plain words; links and emphasis marks dropped).
function headingPlain(raw: string): string {
  return raw
    .replace(/\s*\{#[^}]*\}\s*$/, '')
    .replace(/\s*\{slides:[^}]*\}/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim();
}

interface Planned {
  map: Map<string, string>; // old id -> new id, over all renamed files
  added: { to: string; line: number; id: string }[]; // headings that get an id
  diagrams: Map<string, string>; // old diagram id -> new
}

function planRenames(texts: Record<string, string>): Planned {
  const map = new Map<string, string>();
  const diagrams = new Map<string, string>();
  const added: Planned['added'] = [];
  const newOf = (id: string, r: NonNullable<PartMap['rename']>) => r.prefix + id.replace(r.local, '');
  for (const s of SOURCES) {
    for (const p of s.parts) {
      if (!p.rename) continue;
      const lines = texts[p.to].split('\n');
      let inDir = false; // inside a directive body: a "###" there gets no DOM id
      for (const i of proseLines(lines)) {
        const l = lines[i];
        const h0 = RE_HEADING.exec(l);
        if (/^\s{0,3}:::+\s*$/.test(l)) inDir = false;
        else if (/^\s{0,3}:::+\s*[A-Za-z]/.test(l)) inDir = true;
        else if (h0 && h0[2].length <= 2) inDir = false;
        const a = RE_ANCHOR_END.exec(l);
        if (a) {
          if (map.has(a[1])) die(`id "${a[1]}" is defined twice in the renamed sources`);
          map.set(a[1], newOf(a[1], p.rename));
        }
        const d = RE_DIAGRAM.exec(l);
        if (d) {
          const nid = newOf(d[2], p.rename);
          if (diagrams.has(d[2])) die(`diagram "${d[2]}" is placed twice in the renamed sources`);
          diagrams.set(d[2], nid);
        }
        const h = h0;
        if (h && !a && !inDir) {
          const slug = slugify(headingPlain(h[3]));
          const nid = p.rename.prefix + slug;
          added.push({ to: p.to, line: i, id: nid });
          if (!map.has(slug)) map.set(slug, nid); // links to the old automatic id
        }
      }
    }
  }
  return { map, added, diagrams };
}

function applyRenames(text: string, to: string, plan: Planned): string {
  const lines = text.split('\n');
  const { map, diagrams } = plan;
  const ren = (id: string) => map.get(id) ?? id;
  const renFig = (id: string) => diagrams.get(id) ?? id;
  const addAt = new Map(plan.added.filter((a) => a.to === to).map((a) => [a.line, a.id]));
  let inTerms = false;
  for (const i of proseLines(lines)) {
    let l = lines[i];
    if (/^\s{0,3}:::+\s*terms\b/i.test(l)) inTerms = true;
    else if (/^\s{0,3}:::+\s*$/.test(l)) inTerms = false;
    // {#id} at the end of the line
    l = l.replace(RE_ANCHOR_END, (m, id) => m.replace(`{#${id}}`, `{#${ren(id)}}`));
    // a heading that had no id
    if (addAt.has(i)) l = `${l.replace(/\s+$/, '')} {#${addAt.get(i)}}`;
    // :::diagram id
    l = l.replace(RE_DIAGRAM, (_m, head, id) => head + renFig(id));
    // links: ](#id), ](#fig:id), ](#q:id)
    l = l.replace(/\]\(#(fig:|q:)?([a-z0-9][a-z0-9-]*)\)/g, (m, kind, id) => {
      if (kind === 'fig:') return `](#fig:${renFig(id)})`;
      if (kind === 'q:') return `](#q:${ren(id)})`;
      return map.has(id) ? `](#${ren(id)})` : m;
    });
    // references: {{fig:id}}, {{q:id}}
    l = l.replace(/\{\{(fig|q):([a-z0-9][a-z0-9-]*)\}\}/g, (_m, kind, id) => `{{${kind}:${kind === 'fig' ? renFig(id) : ren(id)}}}`);
    // :::terms rows: the "Defined at" cell (third cell)
    if (inTerms && /^\s*\|/.test(l)) {
      const cells = l.split('|');
      // cells[0] is the text before the first pipe; the third cell is cells[3]
      if (cells.length >= 5) {
        const m = /^(\s*)#([a-z][a-z0-9-]*)(\s*)$/.exec(cells[3]);
        if (m && map.has(m[2])) {
          cells[3] = `${m[1]}#${ren(m[2])}${m[3]}`;
          l = cells.join('|');
        }
      }
    }
    lines[i] = l;
  }
  return lines.join('\n');
}

/* ------------------------------------------------------------ verification */

// Every explicit id over all part files is defined once, and every link and
// reference resolves (the full rules are in check-content.ts; this guards
// the renames themselves).
function verify(texts: Record<string, string>): string[] {
  const problems: string[] = [];
  const defs = new Map<string, string>();
  const figs = new Set<string>();
  const qs = new Set<string>();
  const order = SOURCES.flatMap((s) => s.parts.map((p) => p.to));
  for (const f of order) {
    const lines = texts[f].split('\n');
    for (const i of proseLines(lines)) {
      const l = lines[i];
      const a = RE_ANCHOR_END.exec(l);
      if (a) {
        const prev = defs.get(a[1]);
        if (prev) problems.push(`id "${a[1]}" defined in ${prev} and ${f}.md:${i + 1}`);
        else defs.set(a[1], `${f}.md:${i + 1}`);
        if (/^\s{0,3}:::+\s*(question|q)\b/i.test(l)) qs.add(a[1]);
      }
      const d = RE_DIAGRAM.exec(l);
      if (d) {
        if (figs.has(d[2])) problems.push(`diagram "${d[2]}" placed twice (${f}.md:${i + 1})`);
        figs.add(d[2]);
      }
    }
  }
  for (const f of order) {
    const lines = texts[f].split('\n');
    let inTerms = false;
    for (const i of proseLines(lines)) {
      const l = lines[i].replace(/(`+)[\s\S]*?\1/g, '');
      const at = `${f}.md:${i + 1}`;
      if (/^\s{0,3}:::+\s*terms\b/i.test(l)) inTerms = true;
      else if (/^\s{0,3}:::+\s*$/.test(l)) inTerms = false;
      for (const m of l.matchAll(/\]\(#([^)\s]*)\)/g)) {
        const b = m[1];
        if (b.startsWith('try:') || b.startsWith('slide:')) continue;
        if (b.startsWith('fig:')) {
          if (!figs.has(b.slice(4))) problems.push(`${at}: link #${b} to an unknown figure`);
        } else if (b.startsWith('q:')) {
          if (!qs.has(b.slice(2))) problems.push(`${at}: link #${b} to an unknown question`);
        } else if (!defs.has(b)) problems.push(`${at}: link #${b} does not resolve`);
      }
      for (const m of l.matchAll(/\{\{(fig|q):([a-z0-9-]+)\}\}/g)) {
        if (m[1] === 'fig' ? !figs.has(m[2]) : !qs.has(m[2])) problems.push(`${at}: {{${m[1]}:${m[2]}}} does not resolve`);
      }
      if (inTerms && /^\s*\|/.test(l)) {
        const c = l.split('|')[3];
        const m = c ? /^\s*#([a-z][a-z0-9-]*)\s*$/.exec(c) : null;
        if (m && !defs.has(m[1])) problems.push(`${at}: terms "Defined at" #${m[1]} does not resolve`);
      }
    }
  }
  return problems;
}

/* ------------------------------------------------------------ run */

const stage = fs.mkdtempSync(`/tmp/${project.tmpPrefix}-sync-`);
const sDiag = path.join(stage, 'diagrams');
const sSlides = path.join(stage, 'slides');
fs.mkdirSync(sDiag);
fs.mkdirSync(sSlides);

const lockFiles = checksums();
const texts: Record<string, string> = {};
for (const s of SOURCES) {
  for (const p of s.parts) {
    const src = path.join(s.dir, 'web-content', `${p.from}.md`);
    if (!fs.existsSync(src)) die(`missing source ${relBase(src)}`);
    texts[p.to] = fs.readFileSync(src, 'utf8').replace(/\r\n?/g, '\n');
  }
}

const plan = planRenames(texts);
for (const s of SOURCES) for (const p of s.parts) if (p.rename) texts[p.to] = applyRenames(texts[p.to], p.to, plan);

// Every renamed id must have moved to its file's prefix, and no new id may
// equal an id of a part that is not renamed.
const others = new Set<string>();
for (const s of SOURCES) for (const p of s.parts) if (!p.rename) for (const m of texts[p.to].matchAll(/\{#([a-z][a-z0-9-]*)\}\s*$/gm)) others.add(m[1]);
const collisions: string[] = [];
// Anchor ids and diagram ids are separate namespaces ("#x" and "#fig:x"),
// so each is checked on its own. An added heading id appears once as the
// value of its old automatic slug.
for (const [kind, m] of [['id', plan.map], ['diagram', plan.diagrams]] as const) {
  const seen = new Map<string, string>();
  for (const [o, n] of m) {
    if (kind === 'id' && others.has(n)) collisions.push(`id ${o} -> ${n} (taken by a part that is not renamed)`);
    const prev = seen.get(n);
    if (prev !== undefined) collisions.push(`${kind}s ${prev} and ${o} -> ${n}`);
    seen.set(n, o);
  }
}
if (collisions.length) die(`rename collisions:\n  ${collisions.join('\n  ')}`);

const problems = verify(texts);
if (problems.length) die(`after the renames:\n  ${problems.slice(0, 40).join('\n  ')}${problems.length > 40 ? `\n  ... ${problems.length - 40} more` : ''}`);

for (const [f, t] of Object.entries(texts)) fs.writeFileSync(path.join(stage, `${f}.md`), t);

// Diagrams: SVG bytes unchanged; renamed sources' file names follow the renamed ids.
const diagIndex: Record<string, unknown> = {};
const partTo = (s: Source, part: string) => s.parts.find((p) => p.from === part);
for (const s of SOURCES) {
  const d = path.join(s.dir, 'web-content', 'diagrams');
  if (!fs.existsSync(d)) continue;
  const renamed = s.parts.some((p) => p.rename);
  for (const f of fs.readdirSync(d).filter((n) => n.endsWith('.svg')).sort()) {
    const id = f.slice(0, -4);
    const nid = renamed ? plan.diagrams.get(id) : id;
    if (!nid) die(`${s.name}/web-content/diagrams/${f} is not placed by any :::diagram of its project`);
    if (fs.existsSync(path.join(sDiag, `${nid}.svg`))) die(`diagram file ${nid}.svg comes from two sources`);
    fs.copyFileSync(path.join(d, f), path.join(sDiag, `${nid}.svg`));
  }
  const idx = path.join(d, 'index.json');
  if (fs.existsSync(idx)) {
    const j = JSON.parse(fs.readFileSync(idx, 'utf8')) as Record<string, Record<string, unknown>>;
    for (const [id, e] of Object.entries(j)) {
      const nid = renamed ? plan.diagrams.get(id) ?? id : id;
      const pm = typeof e.part === 'string' ? partTo(s, e.part) : undefined;
      diagIndex[nid] = { ...e, ...(pm ? { part: pm.to } : {}), file: `${nid}.svg` };
    }
  }
}
fs.writeFileSync(path.join(sDiag, 'index.json'), JSON.stringify(diagIndex, null, 1) + '\n');

// Slides: WebP bytes unchanged (keys unchanged); index.json and notes.json
// merged in source order.
const slideIndex: { decks: Record<string, unknown>; counts: Record<string, number>; order: string[]; totalBytes: number; slides: Record<string, unknown> } = {
  decks: {},
  counts: {},
  order: [],
  totalBytes: 0,
  slides: {},
};
const notes: { skip: Record<string, string>; titles: Record<string, string> } = { skip: {}, titles: {} };
for (const s of SOURCES) {
  const d = path.join(s.dir, 'web-content', 'slides');
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((n) => n.endsWith('.webp')).sort()) {
    if (fs.existsSync(path.join(sSlides, f))) die(`slide ${f} comes from two sources`);
    fs.copyFileSync(path.join(d, f), path.join(sSlides, f));
  }
  const idx = JSON.parse(fs.readFileSync(path.join(d, 'index.json'), 'utf8'));
  const counts: Record<string, number> = idx.counts || {};
  for (const lec of Object.keys(counts)) {
    const deck = idx.decks && idx.decks[lec] ? idx.decks[lec] : { width: idx.width, height: idx.height, count: counts[lec] };
    slideIndex.decks[lec] = deck;
    slideIndex.counts[lec] = counts[lec];
  }
  slideIndex.order.push(...(idx.order || []));
  slideIndex.totalBytes += Number(idx.totalBytes) || 0;
  Object.assign(slideIndex.slides, idx.slides || {});
  const nf = path.join(d, 'notes.json');
  const n = fs.existsSync(nf) ? JSON.parse(fs.readFileSync(nf, 'utf8')) : {};
  Object.assign(notes.skip, n.skip || {});
  Object.assign(notes.titles, n.titles || {});
  for (const k of Object.keys(n)) if (k !== 'skip' && k !== 'titles') die(`${s.name} slides/notes.json has an unknown field "${k}"; merge it by hand`);
}
fs.writeFileSync(path.join(sSlides, 'index.json'), JSON.stringify(slideIndex, null, 1) + '\n');
fs.writeFileSync(path.join(sSlides, 'notes.json'), JSON.stringify(notes, null, 2) + '\n');

const webp = fs.readdirSync(sSlides).filter((n) => n.endsWith('.webp'));
const webpBytes = webp.reduce((a, f) => a + fs.statSync(path.join(sSlides, f)).size, 0);
const budget = (project.slideBudgetMB ?? 3.6) * 1024 * 1024;
if (webpBytes > budget) die(`the slides are ${(webpBytes / 1048576).toFixed(2)} MB of WebP, over the budget of ${project.slideBudgetMB} MB (config slideBudgetMB)`);
const expected = project.lectures.reduce((a, l) => a + l.deck.pages, 0);
if (webp.length !== expected) die(`found ${webp.length} slide images, the project config lists ${expected} pages`);

// Swap the staged copy in: part files, diagrams and slides are replaced as a
// whole (a file removed from a source disappears here too).
fs.mkdirSync(CONTENT, { recursive: true });
for (const f of fs.readdirSync(CONTENT)) {
  if (/^part\d+\.md$/.test(f) || f === 'diagrams' || f === 'slides') fs.rmSync(path.join(CONTENT, f), { recursive: true, force: true });
}
for (const f of fs.readdirSync(stage)) fs.cpSync(path.join(stage, f), path.join(CONTENT, f), { recursive: true });
fs.rmSync(stage, { recursive: true, force: true });

// The rename map, by kind, for the record.
const lock = {
  synced: new Date().toISOString(),
  note: 'sha256 of every source file copied by web-app/scripts/sync-sources.ts (paths relative to the folder of the first source); --check compares them',
  renames: {
    ids: Object.fromEntries(plan.map),
    diagrams: Object.fromEntries(plan.diagrams),
    headingIdsAdded: plan.added.map((a) => `${a.to}.md:${a.line + 1} {#${a.id}}`),
  },
  files: lockFiles,
  appBase: appBaseSums(),
};
fs.writeFileSync(LOCK, JSON.stringify(lock, null, 1) + '\n');

console.log(
  `sync-sources: ${Object.keys(texts).length} part files, ${fs.readdirSync(path.join(CONTENT, 'diagrams')).filter((n) => n.endsWith('.svg')).length} diagrams, ` +
    `${webp.length} slides (${(webpBytes / 1048576).toFixed(2)} MB of WebP); ` +
    `renames: ${plan.map.size} ids, ${plan.diagrams.size} diagrams, ${plan.added.length} heading ids added; ` +
    `0 collisions, every link resolves; checksums of ${Object.keys(lockFiles).length} source files in ${LOCK}`,
);
