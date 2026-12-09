// The active project and its folders, for vite.config.js and every node
// script. Plain node (type stripping), no imports outside node:.
//
// Which config file (first match wins):
//   1. NOTES_PROJECT_FILE=<path to a config .ts>   (absolute, or relative to the working directory)
//   2. NOTES_PROJECT=<id>                          projects/<id>.ts in this web-app (OSNOTES_PROJECT also works)
//   3. <web-app>/../notes.config.ts                the project folder this web-app sits in
//   4. <web-app>/project.config.ts                 (legacy: a file that re-exports projects/<id>.ts)
//
// Content folder: NOTES_CONTENT (or OSNOTES_CONTENT) overrides config.paths.content.
//
// Every relative path in the config (paths.*, widgetPacks, checks.selfChecks,
// checks.dashScan, merge.*) resolves against the folder of the config file,
// except the deck PDFs, which resolve against paths.decks.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { ProjectConfig } from '../projects/types.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const WEB_APP = path.resolve(HERE, '..');

const env = (...names: string[]): string => {
  for (const n of names) {
    const v = (process.env[n] || '').trim();
    if (v) return v;
  }
  return '';
};

export interface PackRef {
  spec: string; // as written in the config
  entry: string; // module exporting WIDGETS
  dir: string; // folder searched for *.check.ts self-checks ('' for none)
  keys: string; // keys.ts exporting KEYS ('' when absent)
}

export interface ProjectEnv {
  config: ProjectConfig;
  file: string; // the config file
  configDir: string;
  webApp: string;
  root: string;
  content: string;
  tex: string;
  decks: string;
  slideText: string;
  ratings: string;
  outputDir: string;
  outputFile: string;
  packs: PackRef[];
  selfChecks: string[]; // absolute paths: checks.selfChecks, then each pack folder's *.check.ts
  dashScan: string[]; // absolute paths from checks.dashScan
  deckPdf: (lectureId: string) => string;
}

export function configFile(): string {
  const explicit = env('NOTES_PROJECT_FILE');
  if (explicit) {
    const f = path.resolve(explicit);
    if (!fs.existsSync(f)) throw new Error(`NOTES_PROJECT_FILE: no file at ${f}`);
    return f;
  }
  const id = env('NOTES_PROJECT', 'OSNOTES_PROJECT');
  if (id) {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`NOTES_PROJECT must be a project id such as l67, got "${id}"`);
    const f = path.join(WEB_APP, 'projects', `${id}.ts`);
    if (!fs.existsSync(f)) throw new Error(`NOTES_PROJECT=${id}: no file at ${f}`);
    return f;
  }
  for (const f of [path.join(WEB_APP, '..', 'notes.config.ts'), path.join(WEB_APP, 'project.config.ts')]) {
    if (fs.existsSync(f)) return path.resolve(f);
  }
  throw new Error(
    `no project config: set NOTES_PROJECT_FILE=<path to a config .ts>, or put notes.config.ts next to this web-app (${path.resolve(WEB_APP, '..')})`,
  );
}

const inside = (p: string, dir: string) => {
  const r = path.relative(dir, p);
  return !!r && !r.startsWith('..') && !path.isAbsolute(r);
};

function resolvePack(spec: string, configDir: string): PackRef {
  if (/^[a-z0-9]+$/.test(spec)) {
    // legacy: src/widgets/packs/<name>.ts, self-checks in src/widgets/<name>/
    const entry = path.join(WEB_APP, 'src', 'widgets', 'packs', `${spec}.ts`);
    if (!fs.existsSync(entry)) throw new Error(`widget pack "${spec}" has no file ${entry}`);
    const dir = path.join(WEB_APP, 'src', 'widgets', spec);
    return { spec, entry, dir: fs.existsSync(dir) ? dir : '', keys: '' };
  }
  const p = path.resolve(configDir, spec);
  if (!fs.existsSync(p)) throw new Error(`widget pack "${spec}": nothing at ${p}`);
  if (fs.statSync(p).isDirectory()) {
    const entry = ['index.ts', 'index.tsx'].map((f) => path.join(p, f)).find((f) => fs.existsSync(f));
    if (!entry) throw new Error(`widget pack folder ${p} has no index.ts or index.tsx exporting WIDGETS`);
    const keys = path.join(p, 'keys.ts');
    return { spec, entry, dir: p, keys: fs.existsSync(keys) ? keys : '' };
  }
  if (!/\.(ts|tsx|js|jsx)$/.test(p)) throw new Error(`widget pack "${spec}" must be a folder or a .ts/.tsx module`);
  return { spec, entry: p, dir: '', keys: '' };
}

/** *.check.ts files of a folder and its direct subfolders, sorted. */
function checksIn(dir: string): string[] {
  if (!dir || !fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isFile() && e.name.endsWith('.check.ts')) out.push(p);
    else if (e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.')) {
      for (const f of fs.readdirSync(p)) if (f.endsWith('.check.ts')) out.push(path.join(p, f));
    }
  }
  return out.sort();
}

let cached: ProjectEnv | null = null;

export async function loadProject(): Promise<ProjectEnv> {
  if (cached) return cached;
  const file = configFile();
  const mod = await import(pathToFileURL(file).href);
  const config: ProjectConfig = mod.default;
  if (!config || typeof config !== 'object' || !config.id) throw new Error(`${file} has no default export with an id`);
  for (const l of config.lectures || []) {
    if (!LECTURE_ID.test(l.id)) throw new Error(`${file}: lecture id "${l.id}" must be 1 to 4 upper case letters and a number 0 to 99 (for example L3, or M0 for a course that counts from Module 0)`);
  }
  const lectureIds = new Set((config.lectures || []).map((l) => l.id));
  for (const s of config.sources || []) {
    if (!LECTURE_ID.test(s.id)) throw new Error(`${file}: source id "${s.id}" must be 1 to 4 upper case letters and a number 0 to 99 (for example N3)`);
    if (lectureIds.has(s.id)) throw new Error(`${file}: source id "${s.id}" is also a lecture id; slide keys would clash`);
    if (!lectureIds.has(s.unit)) throw new Error(`${file}: source ${s.id} names unit "${s.unit}", which is not a lecture id of this project`);
  }
  // slideDark: false, or { default?, decks? } (dark slides, scripts/slide-dark.ts)
  const SD: unknown = config.slideDark;
  if (SD !== undefined && SD !== false) {
    if (!SD || typeof SD !== 'object' || Array.isArray(SD)) throw new Error(`${file}: slideDark must be false or an object { default?, decks? }`);
    const sd = SD as Record<string, unknown>;
    for (const k of Object.keys(sd)) if (k !== 'default' && k !== 'decks') throw new Error(`${file}: slideDark has an unknown field "${k}" (only default and decks)`);
    const tones = ['match', 'original', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast']; // src/lib/slideToneCore.ts SLIDE_TONES
    if (sd.default !== undefined && !tones.includes(sd.default as string)) throw new Error(`${file}: slideDark.default must be one of ${tones.map((t) => `'${t}'`).join(', ')}, got ${JSON.stringify(sd.default)}`);
    if (sd.decks !== undefined) {
      if (!sd.decks || typeof sd.decks !== 'object' || Array.isArray(sd.decks)) throw new Error(`${file}: slideDark.decks must be an object such as { L3: 'keep' }`);
      const deckIds = new Set([...lectureIds, ...(config.sources || []).map((s) => s.id)]);
      for (const [k, v] of Object.entries(sd.decks)) {
        if (!deckIds.has(k)) throw new Error(`${file}: slideDark.decks names "${k}", which is not a lecture or source id of this project`);
        if (v !== 'keep') throw new Error(`${file}: slideDark.decks.${k} must be 'keep', got ${JSON.stringify(v)}`);
      }
    }
  }
  checkCourse(config, file);
  // siteHome (Ask AI's "Edit the prompt" link): a relative path or an https address, nothing that could run
  const SH = (config as { siteHome?: unknown }).siteHome;
  if (SH !== undefined && (typeof SH !== 'string' || !SH.trim() || (/^[a-z][a-z0-9+.-]*:/i.test(SH) && !/^https:\/\//i.test(SH)) ||/["'<>\s#?]/.test(SH))) {
    throw new Error(`${file}: siteHome must be a relative path such as '../' or an https address, without quotes, spaces, # or ?; got ${JSON.stringify(SH)}`);
  }
  const configDir = path.dirname(file);
  const at = (p: string | undefined, fallback: string) => (p ? path.resolve(configDir, p) : fallback);
  const P = config.paths || {};
  const root = at(P.root, inside(file, WEB_APP) ? path.resolve(WEB_APP, '..') : configDir);
  const contentEnv = env('NOTES_CONTENT', 'OSNOTES_CONTENT');
  const content = contentEnv ? path.resolve(contentEnv) : at(P.content, path.join(root, 'web-content'));
  const decks = at(P.decks, path.join(root, 'decks'));
  const outputDir = at(P.output, path.resolve(root, '..'));
  const packs = (config.widgetPacks || []).map((s) => resolvePack(s, configDir));
  const C = config.checks || {};
  const selfChecks: string[] = [];
  for (const c of C.selfChecks || []) {
    const f = path.resolve(configDir, c);
    if (!fs.existsSync(f)) throw new Error(`checks.selfChecks: no file at ${f}`);
    if (!selfChecks.includes(f)) selfChecks.push(f);
  }
  for (const p of packs) for (const f of checksIn(p.dir)) if (!selfChecks.includes(f)) selfChecks.push(f);
  cached = {
    config,
    file,
    configDir,
    webApp: WEB_APP,
    root,
    content,
    tex: at(P.tex, path.join(root, 'tex')),
    decks,
    slideText: at(P.slideText, path.join(root, 'src')),
    ratings: at(P.ratings, path.join(root, 'ratings')),
    outputDir,
    outputFile: path.join(outputDir, config.output.html),
    packs,
    selfChecks,
    dashScan: (C.dashScan || []).map((p) => path.resolve(configDir, p)),
    deckPdf: (lec) => {
      const l = config.lectures.find((x) => x.id === lec);
      if (!l) throw new Error(`no lecture ${lec} in the project config`);
      return path.resolve(decks, l.deck.pdf);
    },
  };
  return cached;
}

// config.course (a course split over several pages): the page reads it
// defensively and quietly drops what it cannot use, so a mistake here would
// only show as a missing part switch or settings that are not shared. Say so
// at build time instead. The id rule is the one of src/lib/courseCore.ts.
const COURSE_ID = /^[a-z][a-z0-9_-]{1,40}$/;
function checkCourse(config: ProjectConfig, file: string): void {
  const c = config.course;
  if (!c) return;
  const bad = (why: string) => new Error(`${file}: course ${why}`);
  if (!Array.isArray(c.parts) || c.parts.length < 2) throw bad('needs at least two parts (a course on one page has no course field)');
  c.parts.forEach((p, i) => {
    for (const k of ['label', 'title', 'site', 'file'] as const) {
      if (typeof p[k] !== 'string' || !p[k].trim()) throw bad(`part ${i} has no ${k}`);
    }
  });
  if (!Number.isInteger(c.index) || c.index < 0 || c.index >= c.parts.length) throw bad(`index ${c.index} is not a part (0 to ${c.parts.length - 1})`);
  if (c.id !== undefined && !COURSE_ID.test(c.id)) throw bad(`id "${c.id}" must be lower case letters, digits, - and _, 2 to 41 characters, starting with a letter`);
  if (c.id === undefined) {
    const slug = String(c.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    if (!COURSE_ID.test(slug)) throw bad('has no id and its name gives no usable one; set course.id (the same on every part)');
  }
  for (const r of c.refs || []) {
    if (!Number.isInteger(r.part) || !c.parts[r.part] || r.part === c.index) throw bad(`ref "${r.label}" names part ${r.part}, which is not another part of the course`);
    if (!r.label || !r.target) throw bad('ref needs a label and a target');
  }
}

/** The part of the config the page needs: plain data, no checker data, merge plan, course plan record, paths or file locations. */
export function appConfig(config: ProjectConfig): Record<string, unknown> {
  const { checks: _c, merge: _m, paths: _p, slideTitleIgnore: _s, readOnlyContent: _r, plan: _pl, iconBadge: _ib, ...rest } = config;
  return {
    ...rest,
    lectures: config.lectures.map((l) => ({ ...l, deck: { pages: l.deck.pages, render: l.deck.render } })),
    sources: (config.sources || []).filter((s) => s.show === 'link').map(({ pdf: _p, ...s }) => s),
  };
}

/** Lecture id grammar shared by the parser, the checker and the slide tools: 1 to 4 letters, then 0 to 99 (no leading zero: M0, L3, W12). */
export const LECTURE_ID = /^[A-Z]{1,4}(?:0|[1-9]\d?)$/;
