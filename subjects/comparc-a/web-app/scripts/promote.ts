// Candidate packets and promotion: the page that ships carries exactly the
// part version the judge accepted, with that version's own drawings.
//
// A packet is one candidate version of one part, frozen in a folder:
//
//   <packet>/MANIFEST.json      part, label, sha256 of every file below, diagram index
//   <packet>/<part>.md          the Markdown exactly as written (what the judge reads)
//   <packet>/<part>.tex         the TikZ source of its diagrams (when the part has any)
//   <packet>/diagrams/<id>.svg  the drawings rendered from THAT .tex, public ids unchanged;
//                               a diagram of another part that the Markdown names is copied
//                               from the project and listed as "borrowed"
//   <packet>/diagrams/index.json
//
// Commands (from the project folder, the one holding web-app/ and web-content/):
//
//   node web-app/scripts/promote.ts snapshot <part> --md <file.md> --tex <file.tex | live | none> --out <packet> [--label <text>]
//        Freeze a candidate. --tex names the drawings the judge sees: the draft
//        .tex written with this Markdown, "live" (tex/parts/<part>.tex, when the
//        drawings did not change) or "none"; a Markdown that names a diagram is
//        refused without it (nothing is chosen silently). The packet
//        folder must be new or empty and outside web-content/ (put it under
//        <ratings>/candidates/<part>-rN-<label>/ or /tmp). Renders the .tex into
//        <packet>/diagrams with tex/extract_diagrams.py --tex (its own build folder),
//        checks that every :::diagram the Markdown names has a drawing, writes
//        MANIFEST.json and prints
//          packet <abs path> manifest sha256 <64 hex>
//        Never hand the packet itself to a judge (its MANIFEST names the label and
//        time): build the judge folder with "judge" below.
//
//   node web-app/scripts/promote.ts judge <part> --a <packet> [--b <packet>] --out <judge folder> [--key <key.json>]
//        Build what one judge reads, from the approved plan (course-plan.json in the
//        project folder) and the packets: A/ and B/ (labels shuffled at random) with
//        each candidate's Markdown and its frozen drawings only; sources/ with the
//        part's slides and the unit's notes pages (images and text), the text of
//        cited sources with a coverage duty, the assigned practice problems with
//        their givens (PRACTICE.md), the required textbook passages; and
//        ASSIGNMENT.md listing all of it with the original files and pages. The key
//        (default <judge folder>-key.json, outside the folder) maps A and B to the
//        packets and their manifest hashes.
//
//   node web-app/scripts/promote.ts accept <packet> [--expect <manifest sha256>] [--dry-run] [--archive-strays]
//        Promote an accepted packet. Refuses unless every file still has the
//        hash in MANIFEST.json (and MANIFEST.json itself has --expect, the hash
//        recorded when the packet was judged), the part is in config.parts, and
//        web-content/ holds no stray part*.md that is not a configured part (a
//        "part1-r2.md" would be bundled by the Markdown glob; --archive-strays
//        moves such files into the archive instead). Then:
//          1. archives the current web-content/<part>.md, tex/parts/<part>.tex and
//             the part's SVGs and index entries to <ratings>/archive/<part>-<time>/
//             (outside the content globs);
//          2. copies the packet's Markdown, .tex and own SVGs into place, deletes the
//             part's SVGs that the packet no longer has, and rewrites
//             web-content/diagrams/index.json for that part only (atomically, under
//             the same lock as extract_diagrams.py);
//          3. re-hashes every promoted file against the manifest and prints
//               promoted <file> sha256 <hex>
//             then appends one line to <ratings>/promotions.jsonl.
//        --dry-run prints the plan and changes nothing.
//        Next: node web-app/scripts/publish.ts --dry-run (a fresh build of the
//        promoted sources); its "build ... sha256" line names the file for QA and
//        release (publish.ts --serve-copy).
//
// The functions are exported for scripts/promote.check.ts; only main() loads
// the project config, so the self-check runs without a project.

import { spawnSync } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export interface DiagramEntry {
  part: string;
  caption: string;
  file: string;
}

export interface Manifest {
  kind: 'notes-candidate';
  version: 1;
  part: string;
  label: string;
  created: string;
  files: Record<string, string>; // packet relative path -> sha256
  diagrams: Record<string, DiagramEntry>; // the packet's own drawings (index entries)
  borrowed: string[]; // diagram ids of other parts that the Markdown names
}

export interface Layout {
  content: string; // web-content
  tex: string; // tex (holds parts/ and extract_diagrams.py)
  ratings: string; // archive and promotions log go here
  parts: string[]; // configured part names ('part1')
}

export const sha256File = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const inside = (child: string, parent: string) => {
  const r = path.relative(path.resolve(parent), path.resolve(child));
  return r === '' || (!r.startsWith('..') && !path.isAbsolute(r));
};

/** Diagram ids named by ":::diagram <id>" lines, in order, without repeats. */
export function diagramIds(md: string): string[] {
  const ids: string[] = [];
  for (const m of md.matchAll(/^\s{0,3}:::+\s*diagram\s+(\S+)/gm)) if (!ids.includes(m[1])) ids.push(m[1]);
  return ids;
}

function walkFiles(dir: string, base = dir, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, base, out);
    else if (e.isFile()) out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out.sort();
}

/** Write MANIFEST.json for a packet whose files are in place; returns its sha256. */
export function writeManifest(packet: string, part: string, label: string, diagrams: Record<string, DiagramEntry>, borrowed: string[]): string {
  const files: Record<string, string> = {};
  for (const rel of walkFiles(packet)) if (rel !== 'MANIFEST.json') files[rel] = sha256File(path.join(packet, rel));
  const m: Manifest = { kind: 'notes-candidate', version: 1, part, label, created: new Date().toISOString(), files, diagrams, borrowed };
  const f = path.join(packet, 'MANIFEST.json');
  fs.writeFileSync(f, JSON.stringify(m, null, 1) + '\n');
  return sha256File(f);
}

/** Read and check a packet: every listed file present with its hash, no unlisted file, the Markdown and drawings consistent. */
export function verifyPacket(packet: string, expect?: string): { manifest: Manifest | null; hash: string; problems: string[] } {
  const problems: string[] = [];
  const mf = path.join(packet, 'MANIFEST.json');
  if (!fs.existsSync(mf)) return { manifest: null, hash: '', problems: [`${packet} has no MANIFEST.json (make packets with "promote.ts snapshot")`] };
  const hash = sha256File(mf);
  if (expect && expect !== hash) problems.push(`MANIFEST.json has sha256 ${hash}, the judged packet had ${expect}`);
  let m: Manifest;
  try {
    m = JSON.parse(fs.readFileSync(mf, 'utf8'));
  } catch (e) {
    return { manifest: null, hash, problems: [`MANIFEST.json is not JSON: ${(e as Error).message}`] };
  }
  if (m.kind !== 'notes-candidate' || !m.part || !m.files) return { manifest: null, hash, problems: ['MANIFEST.json is not a notes candidate manifest'] };
  for (const [rel, h] of Object.entries(m.files)) {
    const f = path.join(packet, rel);
    if (!fs.existsSync(f)) problems.push(`${rel} is listed in MANIFEST.json and missing`);
    else if (sha256File(f) !== h) problems.push(`${rel} changed after the snapshot (sha256 ${sha256File(f)}, manifest ${h})`);
  }
  for (const rel of walkFiles(packet)) if (rel !== 'MANIFEST.json' && !(rel in m.files)) problems.push(`${rel} is in the packet but not in MANIFEST.json`);
  const md = `${m.part}.md`;
  if (!(md in m.files)) problems.push(`the packet has no ${md}`);
  else {
    for (const id of diagramIds(fs.readFileSync(path.join(packet, md), 'utf8'))) {
      if (!(`diagrams/${id}.svg` in m.files)) problems.push(`:::diagram ${id} has no drawing in the packet`);
    }
  }
  for (const [id, e] of Object.entries(m.diagrams || {})) if (!(`diagrams/${e.file}` in m.files)) problems.push(`diagram ${id}: ${e.file} is not in the packet`);
  return { manifest: m, hash, problems };
}

/* ------------------------------------------------------------ index lock (shared with extract_diagrams.py) */

const LOCK_NAME = '.index.lock';
const STALE_MS = 5 * 60 * 1000;
const sleep = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Run fn holding <diagrams>/.index.lock (a directory: mkdir is atomic). extract_diagrams.py takes the same lock. */
export function withIndexLock<T>(diagramsDir: string, fn: () => T, timeoutMs = 60_000): T {
  fs.mkdirSync(diagramsDir, { recursive: true });
  const lock = path.join(diagramsDir, LOCK_NAME);
  const t0 = Date.now();
  for (;;) {
    try {
      fs.mkdirSync(lock);
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      try {
        if (Date.now() - fs.statSync(lock).mtimeMs > STALE_MS) fs.rmSync(lock, { recursive: true, force: true });
      } catch {
        /* removed meanwhile */
      }
      if (Date.now() - t0 > timeoutMs) throw new Error(`${lock} is held by another run for over ${timeoutMs / 1000} s; if no extraction or promotion is running, delete it`);
      sleep(100);
    }
  }
  try {
    return fn();
  } finally {
    fs.rmSync(lock, { recursive: true, force: true });
  }
}

/** Write JSON through a temporary file and a rename, so a reader never sees half a file. */
export function writeJsonAtomic(file: string, data: unknown): void {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(data, null, 1));
  fs.renameSync(tmp, file);
}

const readIndex = (f: string): Record<string, DiagramEntry> => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {});

/* ------------------------------------------------------------ accept */

export interface Plan {
  part: string;
  manifestHash: string;
  archiveDir: string;
  archive: [string, string][]; // [from, to]
  copies: [string, string, string][]; // [from, to, sha256]
  removeSvgs: string[];
  strays: string[];
  moveStrays: string[]; // strays archived and removed (--archive-strays)
  problems: string[];
}

const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z').replace('T', '-');

/** Work out what accept would do. Nothing is written. */
export function planAccept(layout: Layout, packet: string, opts: { expect?: string; archiveStrays?: boolean; now?: string } = {}): Plan {
  const v = verifyPacket(packet, opts.expect);
  const plan: Plan = { part: v.manifest?.part ?? '', manifestHash: v.hash, archiveDir: '', archive: [], copies: [], removeSvgs: [], strays: [], moveStrays: [], problems: [...v.problems] };
  const m = v.manifest;
  if (!m) return plan;
  const part = m.part;
  if (!layout.parts.includes(part)) plan.problems.push(`${part} is not a configured part (config.parts: ${layout.parts.join(', ')})`);
  if (inside(packet, layout.content)) plan.problems.push(`the packet ${packet} is inside ${layout.content}; keep packets outside the content folder`);
  const archiveRoot = path.join(layout.ratings, 'archive');
  if (inside(archiveRoot, layout.content)) plan.problems.push(`the archive ${archiveRoot} would be inside the content folder ${layout.content}; set paths.ratings elsewhere`);

  // stray Markdown the part*.md glob would bundle
  const configured = new Set(layout.parts.map((p) => `${p}.md`));
  plan.strays = fs.existsSync(layout.content) ? fs.readdirSync(layout.content).filter((f) => /^part.*\.md$/.test(f) && !configured.has(f)) : [];
  if (plan.strays.length && !opts.archiveStrays) {
    plan.problems.push(`web-content holds part files that are not configured parts and would still be bundled: ${plan.strays.join(', ')} (move them out, or pass --archive-strays)`);
  }

  plan.archiveDir = path.join(archiveRoot, `${part}-${opts.now ?? stamp()}`);
  const diagDir = path.join(layout.content, 'diagrams');
  const index = readIndex(path.join(diagDir, 'index.json'));
  const curMd = path.join(layout.content, `${part}.md`);
  const curTex = path.join(layout.tex, 'parts', `${part}.tex`);
  if (fs.existsSync(curMd)) plan.archive.push([curMd, path.join(plan.archiveDir, `${part}.md`)]);
  if (fs.existsSync(curTex)) plan.archive.push([curTex, path.join(plan.archiveDir, `${part}.tex`)]);
  for (const [id, e] of Object.entries(index)) {
    if (e.part !== part) continue;
    const f = path.join(diagDir, e.file);
    if (fs.existsSync(f)) plan.archive.push([f, path.join(plan.archiveDir, 'diagrams', e.file)]);
    if (!(id in (m.diagrams || {}))) plan.removeSvgs.push(f);
  }
  plan.moveStrays = opts.archiveStrays ? plan.strays.map((s) => path.join(layout.content, s)) : [];
  for (const f of plan.moveStrays) plan.archive.push([f, path.join(plan.archiveDir, 'strays', path.basename(f))]);

  plan.copies.push([path.join(packet, `${part}.md`), curMd, m.files[`${part}.md`]]);
  if (`${part}.tex` in m.files) plan.copies.push([path.join(packet, `${part}.tex`), curTex, m.files[`${part}.tex`]]);
  for (const [id, e] of Object.entries(m.diagrams || {})) {
    if (e.part !== part) plan.problems.push(`diagram ${id} in the packet's own index belongs to ${e.part}`);
    const owner = index[id]?.part;
    if (owner && owner !== part) plan.problems.push(`diagram id ${id} belongs to ${owner} in the project index; ids are never moved between parts`);
    plan.copies.push([path.join(packet, 'diagrams', e.file), path.join(diagDir, e.file), m.files[`diagrams/${e.file}`]]);
  }
  for (const id of m.borrowed || []) {
    const cur = path.join(diagDir, `${id}.svg`);
    const judged = m.files[`diagrams/${id}.svg`];
    if (!fs.existsSync(cur)) plan.problems.push(`borrowed diagram ${id} is no longer in the project`);
    else if (judged && sha256File(cur) !== judged) plan.problems.push(`borrowed diagram ${id} changed in the project since the snapshot; the judge saw another drawing`);
  }
  return plan;
}

/** Carry out a plan with no problems. Returns the promoted files with their hashes after the copy. */
export function applyAccept(layout: Layout, plan: Plan, packet: string): [string, string][] {
  if (plan.problems.length) throw new Error(`refusing: ${plan.problems.join('; ')}`);
  const m: Manifest = JSON.parse(fs.readFileSync(path.join(packet, 'MANIFEST.json'), 'utf8'));
  for (const [from, to] of plan.archive) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
  const diagDir = path.join(layout.content, 'diagrams');
  const indexFile = path.join(diagDir, 'index.json');
  const out: [string, string][] = [];
  withIndexLock(diagDir, () => {
    const index = readIndex(indexFile);
    const previous = Object.fromEntries(Object.entries(index).filter(([, e]) => e.part === plan.part));
    if (plan.archive.length) writeJsonAtomic(path.join(plan.archiveDir, 'index-entries.json'), previous);
    for (const f of plan.moveStrays) fs.rmSync(f);
    for (const f of plan.removeSvgs) fs.rmSync(f, { force: true });
    for (const [from, to] of plan.copies) {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      const tmp = path.join(path.dirname(to), `.${path.basename(to)}.${process.pid}.tmp`);
      fs.copyFileSync(from, tmp);
      fs.renameSync(tmp, to);
    }
    for (const id of Object.keys(previous)) delete index[id];
    Object.assign(index, m.diagrams || {});
    writeJsonAtomic(indexFile, index);
  });
  for (const [, to, h] of plan.copies) {
    const got = sha256File(to);
    if (got !== h) throw new Error(`${to} has sha256 ${got} after the copy, the manifest says ${h}`);
    out.push([to, got]);
  }
  fs.mkdirSync(layout.ratings, { recursive: true });
  // paths relative to the ratings folder, so the record still holds when the
  // project is moved or checked out elsewhere (the Build site workflow); older
  // records with absolute paths are read as they are
  const rel = (f: string) => path.relative(path.resolve(layout.ratings), path.resolve(f)).split(path.sep).join('/');
  fs.appendFileSync(
    path.join(layout.ratings, 'promotions.jsonl'),
    JSON.stringify({ time: new Date().toISOString(), part: plan.part, label: m.label, packet: rel(packet), manifest: plan.manifestHash, archive: plan.archive.length ? rel(plan.archiveDir) : null, files: Object.fromEntries(out.map(([f, h]) => [rel(f), h])) }) + '\n',
  );
  return out;
}

/* ------------------------------------------------------------ release: live files against the accepted packets */

export interface PromotionRecord {
  time: string;
  part: string;
  label?: string;
  packet: string; // relative to the ratings folder (absolute in records written before 2026-12-06)
  manifest: string;
  files: Record<string, string>; // promoted path, relative to the ratings folder (or absolute) -> sha256
}

export function readPromotions(ratings: string): PromotionRecord[] {
  const f = path.join(ratings, 'promotions.jsonl');
  if (!fs.existsSync(f)) return [];
  return fs
    .readFileSync(f, 'utf8')
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l) as PromotionRecord);
}

/**
 * Finding H6 of review 2: before a release build, every part that was ever
 * accepted must still be exactly its latest accepted packet: the Markdown,
 * the .tex and the part's drawings in web-content/diagrams (per index.json)
 * have the promoted hashes, no drawing was added or dropped since, and the
 * packet's MANIFEST.json (when the packet is still there) has the hash the
 * acceptance recorded. Parts never accepted are listed in `unaccepted`
 * (publish refuses them on a real release once any part was accepted).
 */
export function verifyAccepted(layout: Layout): { problems: string[]; accepted: string[]; unaccepted: string[]; records: number } {
  const recs = readPromotions(layout.ratings);
  const problems: string[] = [];
  const latest = new Map<string, PromotionRecord>();
  for (const r of recs) latest.set(r.part, r);
  const index = readIndex(path.join(layout.content, 'diagrams', 'index.json'));
  for (const [part, r] of latest) {
    if (!layout.parts.includes(part)) continue;
    // real paths: /tmp is /private/tmp on macOS, and a record may hold either spelling
    const real = (f: string) => {
      try {
        return fs.realpathSync(f);
      } catch {
        return path.resolve(f);
      }
    };
    const want = new Map(Object.entries(r.files || {}).map(([f, h]) => [real(path.resolve(layout.ratings, f)), h] as const));
    const live = [path.join(layout.content, `${part}.md`), path.join(layout.tex, 'parts', `${part}.tex`)].filter((f) => fs.existsSync(f));
    for (const [, e] of Object.entries(index)) if (e.part === part) live.push(path.join(layout.content, 'diagrams', e.file));
    for (const f of live) {
      const h = want.get(real(f));
      if (!h) problems.push(`${part}: ${path.relative(path.dirname(layout.content), f)} is not in the accepted packet (${r.label ?? r.packet}); snapshot and judge the change, then accept it`);
      else if (!fs.existsSync(f) || sha256File(f) !== h) problems.push(`${part}: ${path.relative(path.dirname(layout.content), f)} changed after acceptance (sha256 ${fs.existsSync(f) ? sha256File(f).slice(0, 12) : 'missing'}, accepted ${h.slice(0, 12)})`);
    }
    for (const f of want.keys()) if (!fs.existsSync(f)) problems.push(`${part}: ${f} was accepted and is missing now`);
    const mf = path.join(path.resolve(layout.ratings, r.packet), 'MANIFEST.json');
    if (fs.existsSync(mf) && sha256File(mf) !== r.manifest) problems.push(`${part}: the accepted packet ${r.packet} changed after acceptance (MANIFEST.json sha256 differs)`);
  }
  const accepted = layout.parts.filter((p) => latest.has(p));
  return { problems, accepted, unaccepted: layout.parts.filter((p) => !latest.has(p)), records: recs.length };
}

/* ------------------------------------------------------------ snapshot */

export function snapshot(layout: Layout, part: string, md: string, tex: string | null, out: string, label: string, buildDir: string): { hash: string; warnings: string[] } {
  const warnings: string[] = [];
  if (!layout.parts.includes(part)) throw new Error(`${part} is not a configured part (config.parts: ${layout.parts.join(', ')})`);
  if (inside(out, layout.content)) throw new Error(`the packet folder ${out} is inside ${layout.content}; the Markdown glob would bundle it`);
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(`the packet folder ${out} is not empty`);
  if (!fs.existsSync(md)) throw new Error(`no Markdown file ${md}`);
  fs.mkdirSync(path.join(out, 'diagrams'), { recursive: true });
  fs.copyFileSync(md, path.join(out, `${part}.md`));
  let own: Record<string, DiagramEntry> = {};
  if (tex) {
    if (!fs.existsSync(tex)) throw new Error(`no TeX file ${tex}`);
    const texOut = path.join(out, `${part}.tex`);
    fs.copyFileSync(tex, texOut);
    const script = path.join(layout.tex, 'extract_diagrams.py');
    const r = spawnSync('python3', ['-I', script, '--tex', texOut, '--out', path.join(out, 'diagrams'), '--build', buildDir, part], { encoding: 'utf8' });
    const said = `${r.stdout || ''}${r.stderr || ''}`.trim();
    if (r.status !== 0) throw new Error(`extract_diagrams.py failed for ${tex}:\n${said}`);
    const idxFile = path.join(out, 'diagrams', 'index.json');
    own = readIndex(idxFile);
  }
  const ids = diagramIds(fs.readFileSync(md, 'utf8'));
  const projIndex = readIndex(path.join(layout.content, 'diagrams', 'index.json'));
  const borrowed: string[] = [];
  for (const id of ids) {
    if (id in own) continue;
    const owner = projIndex[id]?.part;
    const src = path.join(layout.content, 'diagrams', `${id}.svg`);
    if (owner && owner !== part && fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(out, 'diagrams', `${id}.svg`));
      borrowed.push(id);
    } else throw new Error(`:::diagram ${id} has no drawing: it is not in ${tex ?? 'the candidate (no .tex)'}${owner ? '' : ' and no other part owns it'}`);
  }
  for (const id of Object.keys(own)) if (!ids.includes(id)) warnings.push(`diagram ${id} is drawn in the .tex but no :::diagram names it`);
  if (!fs.readdirSync(path.join(out, 'diagrams')).length) fs.rmdirSync(path.join(out, 'diagrams'));
  return { hash: writeManifest(out, part, label, own, borrowed), warnings };
}

/* ------------------------------------------------------------ judge folder */

// Findings H3 and M4 of review 2. What a judge reads is built from the approved
// plan, never from the candidate's own choices: the part's assigned slides and
// notes pages, the sources it must cover (cited ones as text), its assigned
// practice problems with their givens, the required textbook passages and its
// conflicts; plus the candidates under neutral labels A and B, each with the
// drawings frozen in its packet. No packet label, path, hash or time reaches
// the judge folder; they go to the key file, which stays outside it.

export interface JudgeInputs {
  root: string; // project folder (holds course-plan.json and src/)
  content: string;
  part: string;
  unit: string; // unit (lecture) id of the part
  unitTitle: string;
  slides: [number, number]; // the part's slide range in its deck
  deckFrom?: { file: string; pages: [number, number]; at: number }[]; // composed deck: original files and pages
  deckFile?: string; // whole deck file name when not composed
  sources: { id: string; label: string; pages: number; show: 'link' | 'cite' | 'panel'; duty: boolean }[];
}

/** One problem's text out of a sheet's text: from its numbered line to the next numbered line. */
export function problemText(sheet: string, q: string): string | null {
  const num = /^\d+/.exec(q)?.[0];
  if (!num) return null;
  const start = new RegExp(String.raw`^\s*(?:q(?:uestion)?\s*\.?\s*|problem\s*|exercise\s*|\()?${num}(?![0-9])\s*[.):\]]?`, 'i');
  const any = /^\s*(?:q(?:uestion)?\s*\.?\s*|problem\s*|exercise\s*|\()?(\d{1,2})(?![0-9])\s*[.):\]]/i;
  const lines = sheet.replace(/\f/g, '\n').split('\n');
  const i = lines.findIndex((l) => start.test(l) && (/^\s*(q|problem|exercise)/i.test(l) || /^\s*\(?\d{1,2}\s*[.):\]]/.test(l)));
  if (i === -1) return null;
  const out = [lines[i]];
  for (let k = i + 1; k < lines.length && out.length < 60; k++) {
    const m = any.exec(lines[k]);
    if (m && m[1] !== num) break;
    out.push(lines[k]);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const neutral = (s: string) => s.replace(/[\u2013\u2014]/g, '-');

export function buildJudgeFolder(inp: JudgeInputs, packets: { label: 'A' | 'B'; dir: string }[], out: string): string[] {
  const notes: string[] = [];
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(`the judge folder ${out} is not empty`);
  if (inside(out, inp.content)) throw new Error(`the judge folder ${out} is inside ${inp.content}`);
  fs.mkdirSync(out, { recursive: true });
  // candidates: the Markdown and the packet's own (frozen) drawings, nothing else
  for (const p of packets) {
    const dst = path.join(out, p.label);
    fs.mkdirSync(path.join(dst, 'diagrams'), { recursive: true });
    fs.copyFileSync(path.join(p.dir, `${inp.part}.md`), path.join(dst, `${inp.part}.md`));
    const dd = path.join(p.dir, 'diagrams');
    if (fs.existsSync(dd)) for (const f of fs.readdirSync(dd)) if (f.endsWith('.svg')) fs.copyFileSync(path.join(dd, f), path.join(dst, 'diagrams', f));
  }
  const S = path.join(out, 'sources');
  fs.mkdirSync(path.join(S, 'slides'), { recursive: true });
  const idxFile = path.join(inp.content, 'slides', 'index.json');
  const index: { slides?: Record<string, { text?: string; title?: string }> } = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {};
  const L: string[] = [];
  const origin = (k: number) => {
    if (inp.deckFrom) {
      const f = inp.deckFrom.find((x) => k >= x.at && k <= x.at + x.pages[1] - x.pages[0]);
      return f ? `${path.basename(f.file)} page ${f.pages[0] + k - f.at}` : '';
    }
    return inp.deckFile ? `${path.basename(inp.deckFile)} page ${k}` : '';
  };
  L.push(`# What this part must teach (${inp.part})`, '');
  L.push(`Unit ${inp.unit}: ${neutral(inp.unitTitle)}. This list comes from the approved course plan, not from the candidates. Judge every candidate against all of it.`, '');
  L.push('## Slides', '', `Slides ${inp.unit}-${inp.slides[0]} to ${inp.unit}-${inp.slides[1]}; images in \`sources/slides/\`, text in \`sources/SLIDES.md\`.`, '');
  const slideText: string[] = ['# Slide text (extracted; the images are the source of truth)', ''];
  const copyPage = (key: string, what: string) => {
    const img = path.join(inp.content, 'slides', `${key}.webp`);
    if (fs.existsSync(img)) fs.copyFileSync(img, path.join(S, 'slides', `${key}.webp`));
    else notes.push(`${what} ${key}: no image in web-content/slides (run build-slides)`);
    const e = index.slides?.[key];
    slideText.push(`## ${key}${what === 'slide' && origin(+key.split('-')[1]) ? ` (${origin(+key.split('-')[1])})` : ''}`, '', e?.text ? neutral(e.text) : '(no text)', '');
  };
  for (let k = inp.slides[0]; k <= inp.slides[1]; k++) {
    L.push(`- ${inp.unit}-${k}${origin(k) ? `: ${origin(k)}` : ''}`);
    copyPage(`${inp.unit}-${k}`, 'slide');
  }
  L.push('');
  const cover = inp.sources.filter((s) => s.duty || s.show === 'link');
  if (cover.length) {
    L.push('## Other sources this unit must cover', '');
    for (const s of cover) {
      if (s.show === 'link' || s.show === 'panel') {
        L.push(`- ${neutral(s.label)}: pages ${s.id}-1 to ${s.id}-${s.pages}, images in \`sources/slides/\`, text in \`sources/SLIDES.md\`. Every point of the pages this part's markers or range owe is present and explained.`);
        for (let k = 1; k <= s.pages; k++) copyPage(`${s.id}-${k}`, 'page');
      } else {
        const txt = path.join(inp.root, 'src', `${s.id}.txt`);
        if (fs.existsSync(txt)) fs.copyFileSync(txt, path.join(S, `${s.id}-cited.txt`));
        else notes.push(`cited source ${s.id}: no src/${s.id}.txt`);
        L.push(`- ${neutral(s.label)} (cited in words, no images): every point of it is present and explained; its text is \`sources/${s.id}-cited.txt\`.`);
      }
    }
    L.push('');
  }
  fs.writeFileSync(path.join(S, 'SLIDES.md'), slideText.join('\n') + '\n');
  // the plan: topics, practice, references
  const planFile = path.join(inp.root, 'course-plan.json');
  const plan = fs.existsSync(planFile) ? JSON.parse(fs.readFileSync(planFile, 'utf8')) : null;
  if (plan) {
    const topics = (plan.topics || []).filter((t: { units?: string[] }) => (t.units || []).includes(inp.unit));
    if (topics.length) {
      L.push('## Syllabus topics of the unit (each one taught in this part or another part of the unit)', '');
      for (const t of topics) L.push(`- ${t.id}: ${neutral(t.text)}${t.status !== 'in' ? ` (${t.status})` : ''}`);
      L.push('');
    }
    const u = (plan.units || []).find((x: { id: string }) => x.id === inp.unit);
    const srcFile = (sid: string) => (plan.sources || []).find((s: { id: string }) => s.id === sid)?.file ?? sid;
    const items: { sheet: string; label: string; q: string; source: string; marks?: number; page?: number }[] = [];
    for (const p of u?.practice || []) for (const q of p.problems || []) items.push({ sheet: p.id, label: p.label, q: String(q), source: p.source });
    (plan.papers || []).forEach((p: { id?: string; label: string; source: string; useAsQuestions?: boolean; questions?: { q: string; unit: string; marks?: number; page?: number }[] }, i: number) => {
      if (p.useAsQuestions) for (const x of p.questions || []) if (x.unit === inp.unit) items.push({ sheet: p.id || `PP${i + 1}`, label: p.label, q: String(x.q), source: p.source, marks: x.marks, page: x.page });
    });
    if (items.length) {
      fs.mkdirSync(path.join(S, 'practice'), { recursive: true });
      const P: string[] = ['# Assigned practice problems of the unit, with their givens', '', 'Each one is a question of this part or of another part of the unit; a question that names its sheet or paper is the course\'s own problem (RUBRIC step 4). Check its data against the text below.', ''];
      for (const x of items) {
        const txt = path.join(inp.root, 'src', `${x.sheet}.txt`);
        const sheet = fs.existsSync(txt) ? fs.readFileSync(txt, 'utf8') : '';
        if (sheet && !fs.existsSync(path.join(S, 'practice', `${x.sheet}.txt`))) fs.writeFileSync(path.join(S, 'practice', `${x.sheet}.txt`), sheet);
        // the plan's page first; when the number does not start a line there, say so and
        // search the whole paper (verification review N4: never wrong givens in silence)
        const pages = sheet.split('\f');
        const pageText = x.page ? pages[x.page - 1] : undefined;
        let body = problemText(pageText ?? sheet, x.q);
        let warn = '';
        if (!body && pageText !== undefined && sheet) {
          const at = pages.findIndex((t) => problemText(t, x.q));
          if (at !== -1) {
            body = problemText(pages[at], x.q);
            warn = `not found by its number on page ${x.page}, the page the plan gives; the text below is from page ${at + 1}, where it was found. Check it is the right problem`;
          } else {
            body = pageText.trim() || null;
            warn = `not found by its number on page ${x.page} (the page the plan gives) or on any other page; the text below is the whole of page ${x.page}. Find the problem in \`sources/practice/${x.sheet}.txt\``;
          }
          notes.push(`${x.label} problem ${x.q}: ${warn}`);
        }
        P.push(`## ${neutral(x.label)}, problem ${x.q}${x.marks !== undefined ? ` (${x.marks} marks)` : ''} (${path.basename(srcFile(x.source))}${x.page ? `, page ${x.page}` : ''})`, '');
        if (warn) P.push(`> ${neutral(warn)}`, '');
        P.push(body ? `\`\`\`text\n${neutral(body)}\n\`\`\`` : `(not found by its number: read it in \`sources/practice/${x.sheet}.txt\`)`, '');
        if (!sheet) notes.push(`${x.label} problem ${x.q}: no src/${x.sheet}.txt`);
      }
      fs.writeFileSync(path.join(S, 'PRACTICE.md'), P.join('\n'));
      L.push('## Assigned practice', '', `${items.length} problem(s) assigned to unit ${inp.unit}: \`sources/PRACTICE.md\` (givens) and \`sources/practice/\` (whole sheets).`, '');
    }
    const refs = (u?.reference || []) as { cite: string; pages: [number, number] }[];
    if (refs.length) {
      L.push('## Required textbook passages', '');
      refs.forEach((r, k) => {
        const txt = path.join(inp.root, 'src', `ref-${inp.unit}-${k + 1}.txt`);
        if (fs.existsSync(txt)) fs.copyFileSync(txt, path.join(S, `ref-${k + 1}.txt`));
        else notes.push(`reference ${r.cite}: no src/ref-${inp.unit}-${k + 1}.txt`);
        L.push(`- ${neutral(r.cite)}, pages ${r.pages[0]} to ${r.pages[1]}: \`sources/ref-${k + 1}.txt\``);
      });
      L.push('');
    }
  } else notes.push('no course-plan.json: the reading list holds the slides and configured sources only');
  // conflicts of the sections the candidates hold
  const cf = path.join(inp.content, 'conflicts.json');
  if (fs.existsSync(cf)) {
    const all = JSON.parse(fs.readFileSync(cf, 'utf8')) as { id?: string; section: string; a: string; b: string; follows: string; note: string }[];
    const mds = packets.map((p) => fs.readFileSync(path.join(p.dir, `${inp.part}.md`), 'utf8')).join('\n');
    const mine = all.filter((c) => mds.includes(`{#${c.section}}`));
    L.push('## Conflicts between sources', '', ...(mine.length ? mine.map((c) => `- the section ${c.section} follows ${c.follows} over ${c.follows === c.a ? c.b : c.a} because ${neutral(c.note)}`) : ['- none']), '');
  }
  L.push('## Folder', '', `- \`${packets.map((p) => `${p.label}/${inp.part}.md`).join('`, `')}\`: the version(s) to score, each with its own drawings in \`<label>/diagrams/\`.`, '- `sources/`: everything listed above.', '- `render/`: yours, for any renders you make.', '');
  fs.mkdirSync(path.join(out, 'render'), { recursive: true });
  fs.writeFileSync(path.join(out, 'ASSIGNMENT.md'), L.join('\n'));
  return notes;
}

/* ------------------------------------------------------------ command line */

const USAGE = [
  'usage: node web-app/scripts/promote.ts snapshot <part> --md <file.md> --tex <file.tex | live | none> --out <packet> [--label <text>]',
  '       node web-app/scripts/promote.ts judge <part> --a <packet> [--b <packet>] --out <judge folder> [--key <key.json>]',
  '       node web-app/scripts/promote.ts accept <packet> [--expect <manifest sha256>] [--dry-run] [--archive-strays]',
].join('\n');

/**
 * Which .tex a snapshot renders (finding M4 of review 2): never chosen silently.
 * "--tex <file>" (the draft written with the Markdown), "--tex live" (the
 * project's tex/parts/<part>.tex, when the drawings did not change) or
 * "--tex none". Without --tex a Markdown that names a diagram is refused.
 */
export function chooseTex(texArg: string | undefined, md: string, liveTex: string): { tex: string | null; error?: string } {
  if (texArg === 'none') return { tex: null };
  if (texArg === 'live') return fs.existsSync(liveTex) ? { tex: liveTex } : { tex: null, error: `--tex live: there is no ${liveTex}` };
  if (texArg) return { tex: texArg };
  const ids = fs.existsSync(md) ? diagramIds(fs.readFileSync(md, 'utf8')) : [];
  if (!ids.length) return { tex: null };
  const draft = md.replace(/\.md$/i, '.tex');
  return {
    tex: null,
    error: `${path.basename(md)} names ${ids.length} diagram(s); say which drawings the judge sees: --tex ${fs.existsSync(draft) ? draft : '<the draft .tex written with this Markdown>'}, or --tex live (tex/parts/<part>.tex, only when the drawings did not change)`,
  };
}

async function main(argv: string[]): Promise<number> {
  const cmd = argv[0];
  const opt = (name: string) => {
    const i = argv.indexOf(name);
    return i === -1 ? undefined : argv[i + 1];
  };
  if (cmd !== 'snapshot' && cmd !== 'accept' && cmd !== 'judge') {
    console.log(USAGE);
    return 2;
  }
  const { default: project, projectEnv: ENV } = await import('./active-project.ts');
  if (project.readOnlyContent) {
    console.log(`REFUSED project ${project.id} sets readOnlyContent`);
    return 1;
  }
  const layout: Layout = { content: ENV.content, tex: ENV.tex, ratings: ENV.ratings, parts: project.parts.map((p) => p.file) };
  if (cmd === 'snapshot') {
    const part = argv[1];
    const md = opt('--md');
    const out = opt('--out');
    if (!part || part.startsWith('--') || !md || !out) {
      console.log(USAGE);
      return 2;
    }
    const choice = chooseTex(opt('--tex'), path.resolve(md), path.join(ENV.tex, 'parts', `${part}.tex`));
    if (choice.error) {
      console.log(`REFUSED ${choice.error}`);
      return 1;
    }
    const tex = choice.tex;
    const label = opt('--label') ?? path.basename(out);
    const build = fs.mkdtempSync(path.join('/tmp', `${project.tmpPrefix}-snapshot-`));
    try {
      const r = snapshot(layout, part, path.resolve(md), tex ? path.resolve(tex) : null, path.resolve(out), label, build);
      for (const w of r.warnings) console.log(`note  ${w}`);
      console.log(`packet ${path.resolve(out)} manifest sha256 ${r.hash}`);
      return 0;
    } catch (e) {
      console.log(`REFUSED ${(e as Error).message}`);
      return 1;
    } finally {
      fs.rmSync(build, { recursive: true, force: true });
    }
  }
  if (cmd === 'judge') {
    const part = argv[1];
    const a = opt('--a');
    const b = opt('--b');
    const out = opt('--out');
    if (!part || part.startsWith('--') || !a || !out) {
      console.log(USAGE);
      return 2;
    }
    const pp = project.parts.find((p) => p.file === part);
    if (!pp) {
      console.log(`REFUSED ${part} is not a configured part`);
      return 1;
    }
    const given = [a, ...(b ? [b] : [])].map((x) => path.resolve(x));
    const checked = given.map((d) => verifyPacket(d));
    for (const [i, v] of checked.entries()) {
      if (v.problems.length || v.manifest?.part !== part) {
        console.log(`REFUSED ${given[i]}: ${v.problems.join('; ') || `a packet of ${v.manifest?.part}, not ${part}`}`);
        return 1;
      }
    }
    // neutral labels, shuffled: the key alone says which packet is A
    const order = given.length === 2 && randomInt(2) === 1 ? [1, 0] : [0, 1].slice(0, given.length);
    const labelled = order.map((k, i) => ({ label: (i === 0 ? 'A' : 'B') as 'A' | 'B', dir: given[k], v: checked[k] }));
    const lec = project.lectures.find((l) => l.id === pp.lecture)!;
    const planFile = path.join(ENV.root, 'course-plan.json');
    const plan = fs.existsSync(planFile) ? JSON.parse(fs.readFileSync(planFile, 'utf8')) : null;
    const planUnit = plan?.units?.find((u: { id: string }) => u.id === lec.id);
    const planPart = planUnit?.parts?.find((p: { file: string }) => p.file === part);
    const deck = lec.deck as { pdf: string; pages: number; from?: { file: string; pages: [number, number]; at: number }[] };
    const inp: JudgeInputs = {
      root: ENV.root,
      content: ENV.content,
      part,
      unit: lec.id,
      unitTitle: lec.title,
      slides: planPart?.slides ?? [1, deck.pages],
      deckFrom: deck.from,
      deckFile: deck.from ? undefined : deck.pdf,
      sources: (project.sources || [])
        .filter((x) => x.unit === lec.id)
        .map((x) => {
          const also = planUnit?.also?.find((y: { deck: string }) => y.deck === x.id);
          return { id: x.id, label: x.label, pages: x.pages, show: x.show as 'link' | 'cite' | 'panel', duty: also ? also.cover === 'all' : x.cover === 'all' };
        }),
    };
    const outAbs = path.resolve(out);
    const key = path.resolve(opt('--key') ?? `${outAbs.replace(/\/+$/, '')}-key.json`);
    if (inside(key, outAbs)) {
      console.log(`REFUSED the key ${key} must be outside the judge folder`);
      return 1;
    }
    try {
      const notes = buildJudgeFolder(inp, labelled, outAbs);
      for (const n of notes) console.log(`note  ${n}`);
    } catch (e) {
      console.log(`REFUSED ${(e as Error).message}`);
      return 1;
    }
    const files: Record<string, string> = {};
    for (const rel of walkFiles(outAbs)) files[rel] = sha256File(path.join(outAbs, rel));
    fs.mkdirSync(path.dirname(key), { recursive: true });
    fs.writeFileSync(key, JSON.stringify({ part, made: new Date().toISOString(), folder: outAbs, labels: Object.fromEntries(labelled.map((x) => [x.label, { packet: x.dir, manifest: x.v.hash, label: x.v.manifest?.label }])), files }, null, 1) + '\n');
    console.log(`judge folder ${outAbs} (${labelled.map((x) => x.label).join(' and ')}); key ${key}: keep it from the judge`);
    return 0;
  }
  const packet = argv[1];
  if (!packet || packet.startsWith('--')) {
    console.log(USAGE);
    return 2;
  }
  const plan = planAccept(layout, path.resolve(packet), { expect: opt('--expect'), archiveStrays: argv.includes('--archive-strays') });
  console.log(`note  packet ${path.resolve(packet)} (${plan.part || '?'}), manifest sha256 ${plan.manifestHash || '?'}`);
  if (plan.problems.length) {
    for (const p of plan.problems) console.log(`FAIL  ${p}`);
    console.log(`REFUSED ${plan.problems.length} problem(s); nothing was changed`);
    return 1;
  }
  for (const [from, to] of plan.archive) console.log(`archive ${from} -> ${to}`);
  for (const f of plan.removeSvgs) console.log(`remove  ${f} (not in the accepted version)`);
  for (const [from, to] of plan.copies) console.log(`copy    ${from} -> ${to}`);
  if (argv.includes('--dry-run')) {
    console.log('dry run: nothing was changed');
    return 0;
  }
  try {
    for (const [f, h] of applyAccept(layout, plan, path.resolve(packet))) console.log(`promoted ${f} sha256 ${h}`);
  } catch (e) {
    console.log(`REFUSED ${(e as Error).message}`);
    return 1;
  }
  console.log(`accepted ${plan.part}: previous version in ${plan.archive.length ? plan.archiveDir : '(nothing to archive)'}; next: node web-app/scripts/publish.ts --dry-run and record its "build ... sha256" line`);
  return 0;
}

// import.meta.main: a path compare fails under /tmp, which is /private/tmp on macOS (main never ran there)
if (import.meta.main) {
  process.exitCode = await main(process.argv.slice(2));
}
