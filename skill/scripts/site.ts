// site.ts: the GitHub Pages site of the study-notes repo (plain node, runs .ts directly).
//
// The repo holds the skill (skill/), each subject's project (subjects/<slug>/)
// and the site (docs/, served by GitHub Pages from main, /docs):
//   docs/index.html          home page, made by this script from the manifest
//   docs/<slug>/index.html   one released study page per subject
//   docs/subjects.json       the manifest (title, subtitle, sha256, bytes, date, storage prefix)
//   docs/.nojekyll           serve the files as they are
//
// Usage (from anywhere; the repo is the folder above skill/, or --repo <dir>):
//   node <skill>/scripts/site.ts add <slug> <released.html> --title "<title>" [--subtitle "<subtitle>"]
//        [--expect <sha256 printed by publish.ts>] [--storage-prefix <prefix>] [--date YYYY-MM-DD]
//        [--continues <slug> | --continues none]
//        A course split over several pages (notes.config.ts `course`) is one card on the
//        home page: each later page links itself to the page before it, read from the
//        course config the page carries, and gets no card of its own; the first page's
//        card opens the course and offers every page for saving. Its --title must be the
//        course name and its --subtitle covers the whole course. Add the pages in order.
//        --continues is only for a page built without a course config: this page is the
//        next page of subject <slug>. Kept on a later add unless given again ("none" clears it).
//   node <skill>/scripts/site.ts check
//   node <skill>/scripts/site.ts list
//   node <skill>/scripts/site.ts render          # rewrite docs/index.html from the manifest
//   node <skill>/scripts/site.ts remove <slug>
//   node <skill>/scripts/site.ts skill-url <https url> | none
//        the home page's "Download the skill" link (kept in the manifest as skillUrl).
//   node <skill>/scripts/site.ts stats
//        how many people took the skill: downloads of study-notes-skill.zip per release
//        (the home page link and the setup prompt both download it from the latest release),
//        and the repository's views and clones over the last 14 days. Uses gh; GitHub keeps
//        no visit counts for the Pages site itself.
//   node <skill>/scripts/site.ts repo-url <https url> | none
//        the home page's link to the repository, for people who want to read the source
//        (kept in the manifest as repoUrl), e.g. https://github.com/<user>/<repo>
//        Point it at a release asset that always means the newest release, e.g.
//        https://github.com/<user>/<repo>/releases/latest/download/study-notes-skill.zip
//        To publish the skill: commit skill/, then
//          git archive --format=zip --prefix=study-notes-site/ -o /tmp/study-notes-skill.zip HEAD:skill
//          gh release create skill-YYYY-MM-DD /tmp/study-notes-skill.zip --title "Study notes skill, D Mon YYYY" --notes "..."
//
// Every subject shares one origin (https://<user>.github.io), so browser
// storage is shared too: add refuses a page whose storage prefix another
// subject already uses. It also refuses a page over GitHub's 100 MB file limit
// (warns over 50 MB), a page that contains the local home folder path (the repo
// is public), a hash that differs from --expect, and titles with an em or en dash.
// It installs nothing and never touches git: it prints the commit and push to run (stats only reads
// GitHub through gh).
//
// The home page also has a Settings panel (Ask AI about a selection: ChatGPT or Claude, and the
// prompt), saved in the browser under study-notes:site-prefs, a key that belongs to no subject and
// that every notes page on the site reads (web-app src/lib/askCore.ts and askPrefs.ts). So the
// storage prefix "study-notes" is reserved: add refuses a page that uses it.
//
// The Settings panel also offers the Study notes helper, the browser extension in
// skill/helper-extension that attaches the slide in the chat: every write of the home page also
// writes docs/study-notes-helper.zip, a zip of that folder made here (stored, sorted, a fixed date,
// so the same files give the same bytes), and check requires it to be current.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const MB = 1024 * 1024;
export const HARD_LIMIT = 100 * MB; // GitHub refuses a file over 100 MB
export const WARN_LIMIT = 50 * MB; // GitHub warns over 50 MB
const DASHES = /[\u2013\u2014]|--/;

export interface Subject {
  slug: string;
  title: string;
  subtitle: string;
  path: string; // relative to docs/, "<slug>/index.html"
  bytes: number;
  sha256: string;
  updated: string; // YYYY-MM-DD
  storagePrefix: string;
  source: string; // file name of the released page it was copied from
  continues?: string; // slug of the page this one follows (a split course); no card of its own
}
export interface Manifest {
  version: 1;
  subjects: Subject[];
  skillUrl?: string; // the home page's "Download the skill" link (site.ts skill-url)
  repoUrl?: string; // the home page's "Source on GitHub" links (site.ts repo-url)
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The repo this skill lives in (skill/scripts -> repo), or null when the skill is not inside a site repo. */
export function defaultRepo(): string | null {
  const repo = path.resolve(fs.realpathSync(HERE), '..', '..');
  return fs.existsSync(path.join(repo, 'skill', 'SKILL.md')) && (fs.existsSync(path.join(repo, 'docs')) || fs.existsSync(path.join(repo, '.git'))) ? repo : null;
}
export const manifestFile = (repo: string) => path.join(repo, 'docs', 'subjects.json');
export function readManifest(repo: string): Manifest {
  const f = manifestFile(repo);
  if (!fs.existsSync(f)) return { version: 1, subjects: [] };
  const m = JSON.parse(fs.readFileSync(f, 'utf8')) as Manifest;
  if (m.version !== 1 || !Array.isArray(m.subjects)) throw new Error(`${f}: not a version 1 manifest`);
  return m;
}
const writeManifest = (repo: string, m: Manifest) => {
  m.subjects.sort(order);
  fs.writeFileSync(manifestFile(repo), `${JSON.stringify(m, null, 2)}\n`);
};

// The site's icons, copied from the skill's assets beside the home page on every write
// (favicon.png for browsers, apple-touch-icon.png for phones' home screens).
const ICONS: [string, string][] = [['favicon-64.png', 'favicon.png'], ['apple-touch-icon.png', 'apple-touch-icon.png']];

// Each subject's own icon (the default icon with its two letter badge, drawn by the
// web-app build: template/web-app/scripts/subject-icon.ts) is the first <link rel="icon">
// of its page, a data:image/png URI. The home page shows it on the subject's card, inline,
// so the page asks nothing of another site; a page without one (built before the badges,
// with href="data:,") gets the site's favicon.png.
const ICON_LINK = /<link\b[^>]*\brel=["']?icon["']?[^>]*>/i;
const DATA_PNG = /\bhref=(["'])(data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2})\1/;
const HEAD_BYTES = 256 * 1024; // the icon links sit at the top of <head>
/** The data:image/png URI of the first <link rel="icon"> of a page, or null when that link holds none. */
export function pageIcon(html: string): string | null {
  const link = ICON_LINK.exec(html)?.[0];
  return link ? (DATA_PNG.exec(link)?.[2] ?? null) : null;
}
/** Each subject's page icon (slug -> data URI), read from the head of docs/<slug>/index.html; subjects without one are left out. */
export function subjectIcons(repo: string, m: Manifest): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of m.subjects) {
    const f = path.join(repo, 'docs', s.path);
    if (!fs.existsSync(f)) continue;
    const fd = fs.openSync(f, 'r');
    const buf = Buffer.alloc(Math.min(HEAD_BYTES, fs.fstatSync(fd).size));
    fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    const icon = pageIcon(buf.toString('utf8'));
    if (icon) out[s.slug] = icon;
  }
  return out;
}

// The Study notes helper (skill/helper-extension), offered on the home page as a zip that holds
// one folder, study-notes-helper/, to unzip and load unpacked in a Chromium browser.
export const HELPER_DIR = path.join(HERE, '..', 'helper-extension');
export const HELPER_ZIP = 'study-notes-helper.zip';
const HELPER_FOLDER = 'study-notes-helper';

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (b: Buffer) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

/** A zip of the files (name, bytes), stored, in the order given, dated 1 Jan 2020 00:00, each a plain file (mode 644). */
export function storedZip(files: [string, Buffer][]): Buffer {
  const DATE = ((2020 - 1980) << 9) | (1 << 5) | 1;
  const parts: Buffer[] = [];
  const dir: Buffer[] = [];
  let off = 0;
  for (const [name, data] of files) {
    const nm = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0);
    h.writeUInt16LE(20, 4);
    h.writeUInt16LE(0x0800, 6);
    h.writeUInt16LE(0, 8);
    h.writeUInt16LE(0, 10);
    h.writeUInt16LE(DATE, 12);
    h.writeUInt32LE(crc, 14);
    h.writeUInt32LE(data.length, 18);
    h.writeUInt32LE(data.length, 22);
    h.writeUInt16LE(nm.length, 26);
    h.writeUInt16LE(0, 28);
    const e = Buffer.alloc(46);
    e.writeUInt32LE(0x02014b50, 0);
    e.writeUInt16LE((3 << 8) | 20, 4); // made on Unix, so the mode below counts
    e.writeUInt16LE(20, 6);
    e.writeUInt16LE(0x0800, 8);
    e.writeUInt16LE(0, 10);
    e.writeUInt16LE(0, 12);
    e.writeUInt16LE(DATE, 14);
    e.writeUInt32LE(crc, 16);
    e.writeUInt32LE(data.length, 20);
    e.writeUInt32LE(data.length, 24);
    e.writeUInt16LE(nm.length, 28);
    e.writeUInt32LE(((0o100644 << 16) >>> 0), 38);
    e.writeUInt32LE(off, 42);
    parts.push(h, nm, data);
    dir.push(e, nm);
    off += 30 + nm.length + data.length;
  }
  const dirLen = dir.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dirLen, 12);
  end.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, ...dir, end]);
}

/** The helper's zip: every file of the folder but dot files (a Finder .DS_Store), sorted, under study-notes-helper/. null when the folder is missing. */
export function helperZip(dir = HELPER_DIR): Buffer | null {
  if (!fs.existsSync(path.join(dir, 'manifest.json'))) return null;
  const files: string[] = [];
  const walkDir = (d: string, rel: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      if (e.name.startsWith('.')) continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walkDir(path.join(d, e.name), r);
      else if (e.isFile()) files.push(r);
    }
  };
  walkDir(dir, '');
  return storedZip(files.map((f) => [`${HELPER_FOLDER}/${f}`, fs.readFileSync(path.join(dir, f))]));
}

/** Write the home page, its icons and the helper's zip into docs/. */
export function writeHome(repo: string, m: Manifest) {
  const docs = path.join(repo, 'docs');
  fs.mkdirSync(docs, { recursive: true });
  fs.writeFileSync(path.join(docs, 'index.html'), renderIndex(m, subjectIcons(repo, m)));
  for (const [from, to] of ICONS) {
    const src = path.join(HERE, '..', 'assets', from);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(docs, to));
  }
  const zip = helperZip();
  if (zip) fs.writeFileSync(path.join(docs, HELPER_ZIP), zip);
}

export const sha256 = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');

// Storage keys and channel names the app writes (the rule of publish.ts):
// "<prefix>:v1", ":scroll", ":sol", ":pins", ":panel", ":figdark", ":study...",
// ":slidelink...", ":scroll-lec" and "<prefix>-slides".
const KEY_TAIL = String.raw`(?::(?:v1|scroll|sol|pins|panel|figdark|study|slidelink|scroll-lec)\b|-slides\b)`;
export function storagePrefixes(html: string): string[] {
  return [...new Set([...html.matchAll(new RegExp(String.raw`["'\x60]([a-z][a-z0-9_-]*?)${KEY_TAIL}`, 'g'))].map((m) => m[1]))];
}

/**
 * The course a page belongs to, read from the config the build embeds (`course: { id, name, index, parts }`
 * in notes.config.ts): its id, name, place (0 = first page) and the site folders of its parts in reading
 * order (`site: "../<slug>/"`). null for a page that is a whole course.
 */
export function pageCourse(html: string): { id: string; name: string; index: number; sites: string[] } | null {
  const q = `["'\\x60]`;
  const m = new RegExp(String.raw`course:\{id:${q}([^"'\x60]+)${q},name:${q}([^"'\x60]*)${q},index:(\d+)`).exec(html);
  if (!m) return null;
  const sites: string[] = [];
  for (const s of html.slice(m.index, m.index + 50000).matchAll(new RegExp(String.raw`site:${q}\.\./([a-z0-9][a-z0-9-]*)/${q}`, 'g'))) if (!sites.includes(s[1])) sites.push(s[1]);
  return { id: m[1], name: m[2], index: Number(m[3]), sites };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const niceDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
};
const niceSize = (b: number) => (b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Newest first, then by title: the order of the manifest and of the home page. */
export const order = (a: Subject, b: Subject) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug);

/** The home page: self-contained (no request off this site), light and dark, laptop first, deterministic for a given manifest. */
/** The pages of the course whose first page is `first`, in reading order (each later page names the one before it in `continues`). */
export function coursePages(m: Manifest, first: Subject): Subject[] {
  const pages = [first];
  for (;;) {
    const next = m.subjects.find((s) => s.continues === pages[pages.length - 1].slug);
    if (!next || pages.includes(next)) return pages;
    pages.push(next);
  }
}

/** The prompt a visitor pastes into their agent to download and set up the skill (shown under "Download the skill"). */
export function setupPrompt(m: Manifest): string {
  return [
    'Set up the study-notes-site agent skill for me. It turns a course folder (slides, notes, handouts, past papers) into offline study pages that explain every topic from the basics.',
    '',
    `1. Make a new empty folder under /tmp, download ${m.skillUrl} into it and unzip it there. It holds one folder, study-notes-site/.`,
    '2. Read study-notes-site/SKILL.md in full before doing anything else. Do not install, upgrade or remove any software without asking me first.',
    '3. Follow its section "Setup (first use on a computer, before anything else)": ask me its questions with your question tool (where to keep the notes repo, GitHub, the website, keeping the skill in sync), then set everything up from my answers.',
    '4. Make the skill available to you from the repo copy that setup creates at <repo>/skill: link your skills folder to it (Claude Code: ~/.claude/skills/study-notes-site; other agents: your own skills folder), then delete the download in /tmp.',
    '5. Tell me what you set up, and wait for me to point you at a course folder or syllabus.',
    ...(m.repoUrl ? ['', `Source and documentation: ${m.repoUrl}`] : []),
  ].join('\n');
}

/** The storage prefix no subject may use: the site wide settings key study-notes:site-prefs (Ask AI) is not a subject's. */
export const RESERVED_PREFIX = 'study-notes';

// The Settings panel's script (Ask AI about a selection), in a script element of its own after the
// first one: site.check.ts requires the first script to hold no address at all, and tests this one
// the same way once the two prompt addresses are taken out. Nowhere the letters u, r, l and "(" in
// a row (the page's case blind check for CSS url( would see them), so the link maker is linkFor.
// Its key, standard prompt, limits, addresses, image line, validateTemplate, contextBlock (with its
// excerpt cutting) and fillTemplate are a copy of the notes app's web-app/src/lib/askCore.ts;
// site.check.ts runs this script in node:vm and compares. The prompt carries only what an assistant
// that never saw the notes can use: the subject, the topic in words, the question, key idea,
// paragraph, caption or table header the text needs, for a few words the sentence around them, and
// one line about the slide image (pasted from the clipboard, or attached by the Study notes helper
// when its extension marked this page with data-sn-helper="1"). No backquote and no dollar sign
// before a brace in the script: it sits in a template literal here (a backquote is written \x60).
export const SETTINGS_SCRIPT = String.raw`
// Settings: which assistant the Ask button of the notes opens, and the prompt it sends. Saved in this
// browser for every subject on this site under one key that no subject owns; the notes pages read it.
var askSettings = (function () {
  var KEY = 'study-notes:site-prefs';
  var STANDARD = 'This text is from my own course notes on {subject}. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.\n{context}\n\nText:\n"""\n{selection}\n"""';
  var TEMPLATE_MAX = 1200;
  var PLACEHOLDERS = ['selection', 'context', 'subject', 'lecture', 'section'];
  var REMOVED = ['part', 'slide', 'page'];
  var ADDRESS = { chatgpt: 'https://chatgpt.com/?q=', claude: 'https://claude.ai/new?q=' };
  var NAME = { chatgpt: 'ChatGPT', claude: 'Claude' };
  function validateTemplate(t) {
    var s = typeof t === 'string' ? t : '', error = '', unknown = [], removed = [], re = /\{([A-Za-z][A-Za-z0-9_]+)\}/g, m, list;
    if (!s.trim()) error = 'empty';
    else if (s.indexOf('{selection}') === -1) error = 'selection';
    else if (s.length > TEMPLATE_MAX) error = 'long';
    while ((m = re.exec(s))) {
      list = REMOVED.indexOf(m[1]) !== -1 ? removed : PLACEHOLDERS.indexOf(m[1]) === -1 ? unknown : null;
      if (list && list.indexOf(m[0]) === -1) list.push(m[0]);
    }
    return { ok: !error, error: error, unknown: unknown, removed: removed };
  }
  var CONTEXT_MAX = 1200;
  var IMAGE_LINE = 'The image I will paste is the lecture slide this text is based on.';
  var ATTACHED_LINE = 'The attached image is the lecture slide this text is based on.';
  function topicOf(lecture, section) {
    var lec = (lecture || '').trim(), sec = (section || '').trim();
    if (!lec) return sec;
    if (!sec) return lec;
    return sec.split(' > ')[0].toLowerCase().indexOf(lec.toLowerCase()) !== -1 ? sec : lec + ' > ' + sec;
  }
  // excerpts are cut at a sentence end, else at white space outside formulas (askCore.ts clipStart, clipEnd)
  var ABBREV = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|cf|approx|fig|eq|no|resp|al)\.$/i;
  function oneLine(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function dollars(s) { return (s.replace(/\x60\x60\x60[\s\S]*?(?:\x60\x60\x60|$)/g, '').replace(/\x60[^\x60\n]*\x60/g, '').replace(/\\\$/g, '').match(/\$/g) || []).length; }
  function sentenceEnds(s) {
    var ends = [], re = /[.!?]["')\]]*(?=\s|$)/g, m, at;
    while ((m = re.exec(s))) {
      at = m.index + m[0].length;
      if (dollars(s.slice(0, at)) % 2) continue;
      if (s.charAt(m.index) === '.' && ABBREV.test(s.slice(0, m.index + 1))) continue;
      ends.push(at);
    }
    return ends;
  }
  function keepEnd(s, n) {
    if (s.length <= n) return s;
    for (var i = s.length - n + 3; i < s.length; i++) if (/\s/.test(s.charAt(i)) && dollars(s.slice(i)) % 2 === 0) return '...' + s.slice(i + 1);
    return '';
  }
  function keepStart(s, n) {
    if (s.length <= n) return s;
    for (var i = n - 3; i > 0; i--) if (/\s/.test(s.charAt(i)) && dollars(s.slice(0, i)) % 2 === 0) return s.slice(0, i) + '...';
    return '';
  }
  function closeOpen(s) {
    if ((s.match(/\x60\x60\x60/g) || []).length % 2) s += '\n\x60\x60\x60';
    if ((s.match(/\$\$/g) || []).length % 2) s += '\n$$';
    return s;
  }
  function clipStart(s, n) {
    s = s.trim();
    if (s.length <= n) return s;
    if (n < 40) return '';
    var ends = sentenceEnds(s).filter(function (e) { return e + 4 <= n; }), at = ends.length ? ends[ends.length - 1] : -1;
    return closeOpen(at >= n / 2 ? s.slice(0, at) + ' ...' : keepStart(s, n));
  }
  function clipEnd(s, n) {
    s = s.trim();
    if (s.length <= n) return s;
    if (n < 40) return '';
    var ends = sentenceEnds(s), at, i;
    for (i = 0; i < ends.length; i++) if (ends[i] < s.length && s.length - ends[i] + 4 <= n) { at = ends[i]; break; }
    return at !== undefined && s.length - at >= n / 2 ? '... ' + s.slice(at).trim() : keepEnd(s, n);
  }
  function contextBlock(v) {
    var lines = [], topic = topicOf(v.lecture || '', v.section || ''), room = CONTEXT_MAX, held = [];
    function take(s, most, fromEnd) {
      var t = s ? (fromEnd ? clipEnd : clipStart)(s, Math.min(most, room)) : '';
      room -= t.length;
      return t;
    }
    if (topic) lines.push('Topic: ' + topic);
    var q = take((v.question || '').trim(), CONTEXT_MAX);
    if (q) {
      lines.push((v.inSolution ? 'The text is from the worked solution to this question:' : 'Question:') + '\n"""\n' + q + '\n"""');
      held.push(q);
    }
    var sum = take(oneLine(v.summary), 700), bef = sum ? '' : take(oneLine(v.before), 700, true);
    if (sum) lines.push('Summary of the topic: "' + sum + '"');
    if (bef) lines.push('Paragraph before the text: "' + bef + '"');
    held.push(sum, bef);
    var cap = take(oneLine(v.caption), 400);
    if (cap) lines.push('The text explains a figure captioned: "' + cap + '"');
    var head = take(oneLine(v.tableHead), 400);
    if (head) lines.push('Table header: ' + head);
    var row = take(oneLine(v.tableRow), 600);
    if (row) lines.push('Table row: ' + row);
    held.push(cap, row);
    var around = oneLine(v.around);
    if (around && !held.some(function (h) { return !!h && oneLine(h).indexOf(around) !== -1; })) lines.push('Surrounding text, for context: "' + v.around + '"');
    if (v.image) lines.push(v.attached ? ATTACHED_LINE : IMAGE_LINE);
    return lines.join('\n');
  }
  function fillTemplate(t, v) {
    var all = { selection: v.selection || '', subject: v.subject || '', lecture: v.lecture || '', section: v.section || '', context: contextBlock(v), part: '', slide: '', page: '' };
    return String(t)
      .replace(/\{(selection|context|subject|lecture|section|part|slide|page)\}/g, function (_m, k) { return all[k]; })
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  function linkFor(ai, prompt) { return ADDRESS[ai] + encodeURIComponent(prompt); }
  // the Study notes helper (skill/helper-extension) marks the page before this script runs
  var root = document.documentElement;
  var HELPER = !!root && typeof root.getAttribute === 'function' && root.getAttribute('data-sn-helper') === '1';
  var api = { key: KEY, standard: STANDARD, templateMax: TEMPLATE_MAX, contextMax: CONTEXT_MAX, imageLine: IMAGE_LINE, attachedLine: ATTACHED_LINE, helper: HELPER, address: ADDRESS, validateTemplate: validateTemplate, contextBlock: contextBlock, fillTemplate: fillTemplate, linkFor: linkFor };

  var box = document.getElementById('settings');
  if (!box) return api;
  function get(id) { return document.getElementById(id); }
  var radios = { chatgpt: get('ask-ai-chatgpt'), claude: get('ask-ai-claude') };
  var area = get('ask-prompt'), reset = get('ask-reset'), status = get('ask-status'), note = get('ask-unknown'), preview = get('ask-preview'), gone = get('ask-removed'), tryIt = get('ask-try'), image = get('ask-image');
  var subject = box.getAttribute('data-subject') || 'Physics';
  var SAMPLE = { subject: subject, lecture: 'Example topic', section: 'Example section > Example heading', summary: 'The key idea of the section, or else the paragraph before the text, goes here.', around: 'In the notes, the words you select are sent with the sentence around them when you select only a few.', selection: 'the words you select' };
  function sample() {
    var s = {}, k;
    for (k in SAMPLE) if (Object.prototype.hasOwnProperty.call(SAMPLE, k)) s[k] = SAMPLE[k];
    s.image = image.checked;
    s.attached = HELPER;
    return s;
  }
  var ERR = {
    empty: 'Not saved: the prompt is empty.',
    selection: 'Not saved: the prompt needs {selection}, the place where your selected text goes.',
    long: 'Not saved: keep the prompt under 1,200 characters so the selection still fits in the link.'
  };
  var blocked = false, timer = 0;
  // the stored blob, {"v":1,"sections":{...}}; other sections are kept as they are
  function readBlob() {
    var raw = null, b = null, out = { v: 1, sections: {} };
    try { raw = window.localStorage.getItem(KEY); } catch (e) { blocked = true; }
    try { b = raw ? JSON.parse(raw) : null; } catch (e) { b = null; }
    var secs = b && typeof b === 'object' ? b.sections : null;
    if (secs && typeof secs === 'object' && !Array.isArray(secs)) {
      for (var k in secs) {
        if (Object.prototype.hasOwnProperty.call(secs, k) && secs[k] && typeof secs[k] === 'object' && !Array.isArray(secs[k])) out.sections[k] = secs[k];
      }
    }
    return out;
  }
  // read, merge, write: a notes page may have changed the other field meanwhile
  function save(change) {
    var b = readBlob(), a = {}, cur = b.sections.ask || {};
    for (var k in cur) if (Object.prototype.hasOwnProperty.call(cur, k)) a[k] = cur[k];
    change(a);
    b.sections.ask = a;
    try { window.localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { blocked = true; }
  }
  function say(text) { status.textContent = blocked ? 'This browser does not let the page save settings.' : text; }
  function currentAi() { return radios.claude.checked ? 'claude' : 'chatgpt'; }
  function pickAi(ai) { radios.chatgpt.checked = ai !== 'claude'; radios.claude.checked = ai === 'claude'; }
  function unknownLine(u) {
    if (!u.length) return '';
    var list = u.length === 1 ? u[0] : u.slice(0, -1).join(', ') + ' and ' + u[u.length - 1];
    return list + (u.length === 1 ? ' is not a placeholder, so it will be sent as written.' : ' are not placeholders, so they will be sent as written.');
  }
  function removedLine(u) {
    if (!u.length) return '';
    var list = u.length === 1 ? u[0] : u.slice(0, -1).join(', ') + ' and ' + u[u.length - 1];
    return list + (u.length === 1 ? ' is no longer filled in and is' : ' are no longer filled in and are') + ' left out of the prompt, because the AI cannot see your notes, slides or lectures.';
  }
  // the preview, the Try link, Reset and the marks follow the text as it is typed
  function refresh() {
    var t = area.value, v = validateTemplate(t), ai = currentAi(), filled = fillTemplate(t, sample());
    preview.textContent = filled;
    tryIt.textContent = 'Try it in ' + NAME[ai];
    if (v.ok) { tryIt.setAttribute('href', linkFor(ai, filled)); tryIt.removeAttribute('aria-disabled'); }
    else { tryIt.removeAttribute('href'); tryIt.setAttribute('aria-disabled', 'true'); }
    reset.disabled = t === STANDARD;
    if (v.ok) area.removeAttribute('aria-invalid');
    else area.setAttribute('aria-invalid', 'true');
    note.textContent = unknownLine(v.unknown);
    note.hidden = !v.unknown.length;
    gone.textContent = removedLine(v.removed);
    gone.hidden = !v.removed.length;
    return v;
  }
  function savePrompt() {
    var t = area.value;
    if (!validateTemplate(t).ok) return;
    save(function (a) { if (t === STANDARD) delete a.prompt; else a.prompt = t; });
    say('Saved in this browser.');
  }
  area.addEventListener('input', function () {
    var v = refresh();
    clearTimeout(timer);
    if (!v.ok) { say(ERR[v.error]); return; }
    say('');
    timer = setTimeout(savePrompt, 400);
  });
  reset.addEventListener('click', function () {
    clearTimeout(timer);
    area.value = STANDARD;
    save(function (a) { delete a.prompt; });
    refresh();
    say('Saved in this browser.');
  });
  ['chatgpt', 'claude'].forEach(function (ai) {
    radios[ai].addEventListener('change', function () {
      if (!radios[ai].checked) return;
      save(function (a) { a.ai = ai; });
      refresh();
      say('Saved in this browser.');
    });
  });
  // the slide image: on unless stored as false
  image.addEventListener('change', function () {
    var on = image.checked;
    save(function (a) { if (on) delete a.image; else a.image = false; });
    refresh();
    say('Saved in this browser.');
  });
  // from storage: on load, and when a notes page (another tab) changes the choice
  function load() {
    var a = readBlob().sections.ask || {};
    pickAi(a.ai === 'claude' ? 'claude' : 'chatgpt');
    image.checked = a.image !== false;
    if (document.activeElement !== area) area.value = typeof a.prompt === 'string' ? a.prompt : STANDARD;
    var v = refresh();
    if (!v.ok) say(ERR[v.error]);
    else if (blocked) say('');
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) load(); });
  // the helper's line: attached by it, or where to get it
  var on = get('ask-helper-on'), off = get('ask-helper-off'), helperBox = get('helper');
  if (on && off) { on.hidden = !HELPER; off.hidden = HELPER; }
  load();
  box.hidden = false;
  if (location.hash === '#settings' && box.scrollIntoView) box.scrollIntoView();
  else if (location.hash === '#helper' && helperBox && helperBox.scrollIntoView) helperBox.scrollIntoView();
  return api;
})();
`;

/** The Settings panel (Ask AI about a selection), hidden until its script runs. `subject`: the preview's sample subject. */
function settingsSection(subject: string): string {
  return `  <section class="how settings" id="settings" data-subject="${esc(subject || 'Physics')}" hidden>
    <h2>Settings</h2>
    <div class="box">
      <h3>Ask AI about a selection</h3>
      <p>Select text in the notes and an Ask button appears next to it. It opens ChatGPT or Claude in a new tab with the prompt below, your selection, the subject and topic it is from, and the notes around it that it needs. Nothing is sent until you click.</p>
      <fieldset>
        <legend class="field">Ask with</legend>
        <label class="opt"><input type="radio" name="ask-ai" value="chatgpt" id="ask-ai-chatgpt"> ChatGPT</label>
        <label class="opt"><input type="radio" name="ask-ai" value="claude" id="ask-ai-claude"> Claude</label>
      </fieldset>
      <p class="field-row"><label class="opt"><input type="checkbox" id="ask-image" aria-describedby="ask-image-help" checked> Attach the slide image</label></p>
      <p class="hint" id="ask-image-help">When the text follows a lecture slide, Ask also copies that slide: press Cmd+V on a Mac, Ctrl+V elsewhere, in the chat to attach it. Saved offline copies send text only, unless the helper below is installed.</p>
      <div class="helper" id="helper">
        <p class="hint helper-on" id="ask-helper-on" hidden>Slide attached automatically by the Study notes helper.</p>
        <div id="ask-helper-off">
          <p class="hint">Skip the paste: the Study notes helper, a small extension for Chrome, Helium and other Chromium browsers, attaches the slide in the chat for you, so you only press Send. <a href="${HELPER_ZIP}" download="${HELPER_ZIP}">Download the helper (.zip)</a></p>
          <ol class="hint steps">
            <li>Unzip it, open chrome://extensions (helium://extensions in Helium) and turn on Developer mode.</li>
            <li>Click Load unpacked and choose the study-notes-helper folder. For saved offline copies, also turn on Allow access to file URLs in its Details.</li>
          </ol>
        </div>
      </div>
      <label class="field" for="ask-prompt">Prompt</label>
      <textarea id="ask-prompt" rows="7" spellcheck="true" aria-describedby="ask-help ask-unknown ask-removed ask-status"></textarea>
      <p class="hint" id="ask-help">Write {selection} where the selected text should go. You can also use {context} (the topic; the question, key idea, paragraph before, caption or table header the text needs; for a few words the sentence around them; and a line about the slide image), {subject}, {lecture} and {section}.</p>
      <p class="hint" id="ask-unknown" hidden></p>
      <p class="row"><button type="button" id="ask-reset">Reset to the standard prompt</button><span class="status" id="ask-status" role="status" aria-live="polite"></span></p>
      <p class="field" id="ask-preview-label">Preview</p>
      <pre id="ask-preview" aria-labelledby="ask-preview-label"></pre>
      <p class="hint" id="ask-removed" hidden></p>
      <p class="row"><span class="hint">With a sample selection. In the notes the real topic and notes are filled in, in words: the prompt names no slide or lecture numbers.</span><a class="btn" id="ask-try" target="_blank" rel="noopener noreferrer" aria-disabled="true">Try it in ChatGPT</a></p>
      <p class="hint last">Saved in this browser for every subject on this site. A saved offline copy keeps its own choice and uses the standard prompt.</p>
    </div>
  </section>
`;
}

/** `icons`: each subject's page icon (subjectIcons); a card without one shows favicon.png. */
export function renderIndex(m: Manifest, icons: Record<string, string> = {}): string {
  // one card per course: a page that continues another is listed on the first page's card
  const firsts = m.subjects.filter((s) => !s.continues);
  const courses = firsts.map((s) => {
    const pages = coursePages(m, s);
    const updated = pages.map((p) => p.updated).sort().pop()!;
    return { s, pages, updated, bytes: pages.reduce((n, p) => n + p.bytes, 0) };
  });
  courses.sort((a, b) => order({ ...a.s, updated: a.updated }, { ...b.s, updated: b.updated }));
  // one quiet line under the button: the single link "Save for offline", or for a course in parts
  // "Save for offline (.zip)", which the page's script builds in the browser from the parts it serves
  // (one folder holding every part under its own file name, so the links between parts work), and
  // "or one part at a time: Part 1, Part 2" (also the way without scripts)
  const saveLinks = (s: Subject, pages: Subject[], updated: string) => {
    const file = (p: Subject) => p.source || `${p.slug}-notes.html`;
    if (pages.length === 1) return `<a class="save" href="${esc(pages[0].slug)}/index.html" download="${esc(file(pages[0]))}">Save for offline</a>`;
    const folder = `${s.title} notes`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
    const list = JSON.stringify(pages.map((p) => ({ href: `${p.slug}/index.html`, name: file(p), bytes: p.bytes })));
    return (
      `<span class="zipline"><a class="save" href="${esc(pages[0].slug)}/index.html" download="${esc(file(pages[0]))}" data-zip="${esc(list)}" data-folder="${esc(folder)}" data-date="${esc(updated)}">Save for offline (.zip)</a><span class="zipnote" role="status"></span></span>` +
      'or one part at a time: ' +
      pages.map((p, i) => `<a class="save" href="${esc(p.slug)}/index.html" download="${esc(file(p))}">Part ${i + 1}</a>`).join(', ')
    );
  };
  const cards = courses
    .map(
      ({ s, pages, updated, bytes }) => `    <li class="card">
      <h2><a href="${esc(s.slug)}/"><img class="icon" src="${esc(icons[s.slug] || 'favicon.png')}" alt="" width="28" height="28"><span>${esc(s.title)}</span></a></h2>
      ${s.subtitle ? `<p class="sub">${esc(s.subtitle)}</p>` : '<p class="sub"></p>'}
      <p class="meta">${niceSize(bytes)} · ${pages.length > 1 ? `${pages.length} parts · ` : ''}Updated <time datetime="${esc(updated)}">${niceDate(updated)}</time></p>
      <p class="actions"><a class="open" href="${esc(s.slug)}/">Open notes</a></p>
      <p class="saves">${saveLinks(s, pages, updated)}</p>
    </li>`,
    )
    .join('\n');
  const subjects = courses;
  const latest = courses.map((c) => c.updated).sort().pop();
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="description" content="Offline study notes for each subject: notes that explain from the basics beside the lecture slides.">
<title>Study notes</title>
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<style>
  /* the notes app's palette and type (web-app/src/styles.css), so the first click stays in one product */
  :root {
    --bg: #fbfaf7; --paper: #ffffff; --ink: #1d1c1a; --muted: #5d5a53; --rule: #e0dcd2;
    --accent: #1f5f8b; --accent-ink: #ffffff; --warn: #b23b3b;
    --serif: "Iowan Old Style", "Charter", "Source Serif Pro", "Source Serif 4", Georgia, serif;
    --sans: -apple-system, "SF Pro Text", "Inter", system-ui, "Segoe UI", Roboto, sans-serif;
  }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #15171a; --paper: #1c1f23; --ink: #e9e6e0; --muted: #a5a199; --rule: #32373e; --accent: #80b6dc; --accent-ink: #0f171d; --warn: #e58e88; }
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 var(--sans); }
  main { max-width: 44rem; margin: 0 auto; padding: 4.5rem 2rem 3rem; }
  header { display: grid; gap: .6rem; margin-bottom: 2.75rem; }
  .kicker { margin: 0; font-size: .95rem; font-weight: 600; color: var(--accent); }
  h1 { margin: 0; font: 600 clamp(2.2rem, 4vw, 3rem)/1.1 var(--serif); letter-spacing: -.015em; text-wrap: balance; }
  .lead { margin: 0; color: var(--muted); font-size: 1.06rem; text-wrap: pretty; }
  .grid { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr)); }
  .card { display: flex; flex-direction: column; background: var(--paper); border: 1px solid var(--rule); border-radius: 8px; padding: 20px 24px; }
  .card h2 { margin: 0; font: 600 1.45rem/1.2 var(--serif); }
  .card h2 a { display: inline-flex; align-items: center; gap: 10px; color: inherit; text-decoration: none; }
  .card h2 .icon { flex: none; width: 28px; height: 28px; }
  .card h2 a:hover span { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .sub { margin: .35rem 0 0; color: var(--muted); min-height: 1.55em; }
  .meta { margin: 1.1rem 0 0; padding-top: .8rem; border-top: 1px solid var(--rule); font-size: .85rem; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .actions { display: flex; margin: 16px 0 0; }
  .open { display: inline-flex; align-items: center; height: 32px; padding: 0 12px; border-radius: 6px; background: var(--accent); color: var(--accent-ink); font-size: .875rem; font-weight: 600; text-decoration: none; }
  .open:hover { background: color-mix(in srgb, var(--accent) 86%, var(--ink)); }
  .saves { margin: 12px 0 0; font-size: .8125rem; color: var(--muted); }
  .save { color: var(--accent); text-decoration: none; }
  .save:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .zipline { display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 1.55em; }
  .zipnote { color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zipnote:empty { display: none; }
  .zipbar { display: flex; flex: 1; align-items: center; gap: 10px; min-width: 0; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .zipbar .track { flex: 1; min-width: 3rem; max-width: 12rem; height: 6px; border-radius: 3px; background: var(--rule); overflow: hidden; }
  .zipbar .fill { display: block; height: 100%; width: 0; border-radius: 3px; background: var(--accent); transition: width .2s linear; }
  .zipbar .ztext { flex: none; }
  @media (prefers-reduced-motion: reduce) { .zipbar .fill { transition: none; } }
  .empty { color: var(--muted); }
  .how { margin-top: 3rem; font-size: .9rem; color: var(--muted); }
  .how h2 { margin: 0 0 .4rem; font: 600 1rem/1.3 var(--sans); color: var(--ink); }
  .how p { margin: 0 0 .5rem; text-wrap: pretty; }
  .how code { font: .85em ui-monospace, "SF Mono", Menlo, monospace; }
  .how a { color: var(--accent); text-decoration: none; }
  .how a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .how h3 { margin: 1.25rem 0 .3rem; font: 600 .95rem/1.3 var(--sans); color: var(--ink); }
  .prompt { position: relative; margin: .6rem 0 0; }
  .prompt pre { margin: 0; padding: 12px 64px 12px 14px; background: var(--paper); color: var(--ink); border: 1px solid var(--rule); border-radius: 8px; font: .8rem/1.55 ui-monospace, "SF Mono", Menlo, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
  .copy { position: absolute; top: 8px; right: 8px; height: 28px; padding: 0 10px; border: 1px solid var(--rule); border-radius: 6px; background: var(--bg); color: var(--ink); font: 600 .75rem/1 var(--sans); cursor: pointer; }
  .copy:hover { border-color: var(--muted); }
  .copy:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .settings .box { margin-top: .6rem; background: var(--paper); border: 1px solid var(--rule); border-radius: 8px; padding: 20px 24px; }
  .settings .box h3 { margin: 0 0 .3rem; }
  .settings .field { display: block; margin: 1.1rem 0 .4rem; padding: 0; font-weight: 600; color: var(--ink); }
  .settings fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
  .settings .opt { display: inline-flex; align-items: center; gap: 6px; margin: 0 18px 0 0; min-height: 32px; color: var(--ink); cursor: pointer; }
  .settings input[type="radio"], .settings input[type="checkbox"] { margin: 0; width: 16px; height: 16px; accent-color: var(--accent); }
  .settings .field-row { margin: .8rem 0 0; }
  .settings textarea { display: block; width: 100%; margin: 0; padding: 10px 12px; border: 1px solid var(--rule); border-radius: 6px; background: var(--bg); color: var(--ink); font: .9rem/1.5 var(--sans); resize: vertical; }
  .settings textarea[aria-invalid="true"] { border-color: var(--warn); box-shadow: 0 0 0 1px var(--warn); }
  .settings .hint { margin: .45rem 0 0; font-size: .8125rem; color: var(--muted); }
  .settings .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; margin: .6rem 0 0; }
  .settings .row .hint { margin: 0; flex: 1 1 14rem; }
  .settings button, .settings .btn { display: inline-flex; align-items: center; height: 32px; padding: 0 12px; border: 1px solid var(--rule); border-radius: 6px; background: var(--bg); color: var(--ink); font: 600 .8125rem/1 var(--sans); text-decoration: none; white-space: nowrap; cursor: pointer; }
  .settings button:hover:not(:disabled), .settings .btn[href]:hover { border-color: var(--muted); text-decoration: none; }
  .settings button:disabled, .settings .btn:not([href]) { opacity: .5; cursor: default; }
  .settings button:focus-visible, .settings textarea:focus-visible, .settings input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .settings pre { margin: 0; padding: 10px 12px; max-height: 16rem; overflow: auto; background: var(--bg); color: var(--ink); border: 1px solid var(--rule); border-radius: 6px; font: .85rem/1.5 var(--sans); white-space: pre-wrap; overflow-wrap: anywhere; }
  .settings .status { font-size: .8125rem; color: var(--muted); }
  .settings .last { margin-top: 1.1rem; padding-top: .8rem; border-top: 1px solid var(--rule); }
  .settings .steps { margin: .35rem 0 0; padding-left: 1.3rem; }
  .settings .steps li { margin: .15rem 0 0; }
  .settings .helper-on { color: var(--ink); }
  .repo { margin: .15rem 0 0; font-size: .9rem; }
  .repo a, footer a { color: var(--accent); text-decoration: none; }
  .repo a:hover, footer a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  footer { margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--rule); font-size: .8rem; color: var(--muted); }
  @media (max-width: 40rem) { main { padding: 2.5rem 1rem 2rem; } header { margin-bottom: 2rem; } .settings .box { padding: 16px; } }
</style>
</head>
<body>
<main>
  <header>
    <p class="kicker">Study notes</p>
    <h1>Course notes that explain from the basics</h1>
    <p class="lead">Every subject in one place: every topic explained step by step, worked numericals, practice questions with full solutions, and the lecture slide beside the notes as you read.</p>
${m.repoUrl ? `    <p class="repo"><a href="${esc(m.repoUrl)}">Read the source on GitHub</a></p>\n` : ''}  </header>
${subjects.length ? `  <ul class="grid">\n${cards}\n  </ul>` : '  <p class="empty">No subjects yet.</p>'}
  <section class="how">
    <h2>Reading offline</h2>
    <p>Each subject is one file with its slides, figures and maths inside. Save it, open it in any browser, and it works without a connection. A long course comes in parts: Save for offline gives one zip with every part in one folder. Unzip it and keep the parts together, so the link from one part to the next still works.</p>
    <p>Your place, grades and pins are saved in this browser only, separately for each subject.</p>
  </section>
${m.skillUrl ? `  <section class="how">
    <h2>Make notes for your own course</h2>
    <p>These notes are made by an AI agent skill. Download it, add the folder to your agent's skills (for example <code>~/.claude/skills/</code> for Claude Code), then point the agent at a course folder or syllabus.</p>
    <p><a class="skill" href="${esc(m.skillUrl)}">Download the skill (.zip)</a></p>
    <h3 id="setup-with-agent">Set it up with your agent</h3>
    <p>Or copy this prompt into your coding agent (Claude Code, Codex or another). It downloads the skill, asks you a few questions and sets everything up.</p>
    <div class="prompt">
      <pre id="setup-prompt" aria-labelledby="setup-with-agent">${esc(setupPrompt(m))}</pre>
      <button type="button" class="copy" data-copy="setup-prompt">Copy</button>
    </div>
  </section>
` : ''}${settingsSection(courses[0] ? courses[0].s.title : '')}  <footer>${subjects.length} subject${subjects.length === 1 ? '' : 's'}${latest ? `, last updated ${niceDate(latest)}` : ''}.${m.repoUrl ? ` <a href="${esc(m.repoUrl)}">Source on GitHub</a>` : ''}</footer>
</main>
<script>
// Copy buttons: put the text of the element named in data-copy on the clipboard.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('button[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.getAttribute('data-copy')), text = el ? el.textContent : '';
      function done(ok) { b.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(function () { b.textContent = 'Copy'; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else {
        var r = document.createRange(); r.selectNodeContents(el); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} done(ok);
      }
    });
  });
})();
// Save for offline (.zip): download every part of the course from this site into the browser and
// hand over one zip (stored, not compressed: the pages are mostly WebP, already compressed). The
// zip is made here on the reader's computer; nothing is sent anywhere. While it runs, the link's
// line becomes one progress bar with "Downloading 45%" (the megabytes go to screen readers), and
// the messages after it take the same line, so the card never changes height.
(function () {
  if (!window.fetch || !window.Blob || !window.TextEncoder || !window.URL) return;
  var T = new Uint32Array(256);
  for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  function crcAdd(c, b) { for (var i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return c; }
  function zip(files, date) {
    var d = String(date || '1980-01-01').split('-'), dt = ((+d[0] - 1980) << 9) | (+d[1] << 5) | +d[2];
    var parts = [], dir = [], off = 0, dirLen = 0, enc = new TextEncoder();
    files.forEach(function (f) {
      var nm = enc.encode(f.name), sum = f.crc, len = f.size;
      var h = new DataView(new ArrayBuffer(30 + nm.length));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, dt, true);
      h.setUint32(14, sum, true); h.setUint32(18, len, true); h.setUint32(22, len, true); h.setUint16(26, nm.length, true);
      new Uint8Array(h.buffer).set(nm, 30);
      var e = new DataView(new ArrayBuffer(46 + nm.length));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(14, dt, true);
      e.setUint32(16, sum, true); e.setUint32(20, len, true); e.setUint32(24, len, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      new Uint8Array(e.buffer).set(nm, 46);
      parts.push(h.buffer); parts = parts.concat(f.chunks); dir.push(e.buffer); off += 30 + nm.length + len; dirLen += 46 + nm.length;
    });
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, dirLen, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(dir, [end.buffer]), { type: 'application/zip' });
  }
  function mb(b) { return (b / 1048576).toFixed(b < 10485760 ? 1 : 0); }
  // one part: stream it, keeping its chunks and its CRC as they arrive, and report each chunk's bytes
  function get(item, onBytes) {
    return fetch(item.href, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var chunks = [], size = 0, c = 0xffffffff;
      function add(u) { chunks.push(u); size += u.length; c = crcAdd(c, u); onBytes(u.length); }
      if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { add(new Uint8Array(b)); return { chunks: chunks, size: size, crc: (c ^ 0xffffffff) >>> 0 }; });
      var rd = r.body.getReader();
      return (function pump() {
        return rd.read().then(function (x) {
          if (x.done) return { chunks: chunks, size: size, crc: (c ^ 0xffffffff) >>> 0 };
          add(x.value); return pump();
        });
      })();
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[data-zip]'), function (a) {
    var line = a.parentNode, note = a.nextElementSibling;
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (line.querySelector('.zipbar')) return;
      var list = JSON.parse(a.getAttribute('data-zip')), folder = a.getAttribute('data-folder'), got = [], i = 0;
      var total = list.reduce(function (s, x) { return s + (x.bytes || 0); }, 0) || 1, have = 0;
      var bar = document.createElement('span'), track = document.createElement('span'), fill = document.createElement('span'), txt = document.createElement('span');
      bar.className = 'zipbar'; track.className = 'track'; fill.className = 'fill'; txt.className = 'ztext';
      bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Downloading the course'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
      track.appendChild(fill); bar.appendChild(track); bar.appendChild(txt);
      if (note) note.textContent = '';
      a.hidden = true; line.insertBefore(bar, a);
      var last = -1;
      function show(word) {
        var pct = Math.min(100, Math.floor((have / total) * 100));
        if (pct === last && !word) return;
        last = pct; fill.style.width = pct + '%'; bar.setAttribute('aria-valuenow', String(pct));
        txt.textContent = word || 'Downloading ' + pct + '%';
        bar.setAttribute('aria-valuetext', word || pct + '%, ' + mb(have) + ' of ' + mb(total) + ' MB');
      }
      // the message stands in the link's place for a few seconds, then the link comes back
      function finish(msg) {
        bar.remove();
        if (note) note.textContent = msg;
        setTimeout(function () { if (note) note.textContent = ''; a.hidden = false; }, 7000);
      }
      show();
      (function next() {
        if (i === list.length) {
          show('Making the zip...');
          return setTimeout(function () {
            var url = URL.createObjectURL(zip(got, a.getAttribute('data-date'))), t = document.createElement('a');
            t.href = url; t.download = folder + '.zip'; document.body.appendChild(t); t.click(); t.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
            finish('Saved. Unzip it and open any part.');
          }, 30);
        }
        var item = list[i];
        get(item, function (n) { have += n; show(); })
          .then(function (f) { f.name = folder + '/' + item.name; got.push(f); i++; next(); })
          .catch(function () { finish('Could not download. Save each part below.'); });
      })();
    });
  });
})();
</script>
<script id="settings-script">${SETTINGS_SCRIPT}</script>
</body>
</html>
`;
}

export interface AddOptions {
  title: string;
  subtitle?: string;
  expect?: string;
  storagePrefix?: string;
  date?: string;
  continues?: string; // slug, or 'none' to clear; undefined keeps the current value
}
export interface Result {
  errors: string[];
  warnings: string[];
  notes: string[];
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,40}$/;
const RESERVED = new Set(['index', 'assets', 'subjects']);

/** Copy a released page to docs/<slug>/index.html, record it, rewrite the home page. Nothing is written when an error is found. */
export function addSubject(repo: string, slug: string, file: string, o: AddOptions): Result {
  const r: Result = { errors: [], warnings: [], notes: [] };
  if (!SLUG.test(slug) || RESERVED.has(slug)) r.errors.push(`slug "${slug}" must be lower case letters, digits and hyphens (not ${[...RESERVED].join(', ')})`);
  if (!o.title?.trim()) r.errors.push('--title is required');
  for (const [k, v] of [['title', o.title], ['subtitle', o.subtitle]] as const) if (v && DASHES.test(v)) r.errors.push(`--${k} has an em dash, en dash or "--"; write it without one`);
  const now = new Date();
  const date = o.date || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; // local date
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) r.errors.push(`--date ${date} must be YYYY-MM-DD`);
  const abs = path.resolve(file);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    r.errors.push(`${abs} is not a file`);
    return r;
  }
  if (!/\.html?$/i.test(abs)) r.errors.push(`${abs} is not an .html file`);
  const buf = fs.readFileSync(abs);
  const hash = sha256(buf);
  if (o.expect && o.expect.toLowerCase() !== hash) r.errors.push(`${path.basename(abs)} has sha256 ${hash}, not the expected ${o.expect} (publish.ts printed the hash of the file it published)`);
  if (buf.length > HARD_LIMIT) r.errors.push(`${path.basename(abs)} is ${niceSize(buf.length)}, over GitHub's 100 MB file limit; split the page`);
  else if (buf.length > WARN_LIMIT) r.warnings.push(`${path.basename(abs)} is ${niceSize(buf.length)}, over GitHub's 50 MB warning size`);
  const html = buf.toString('utf8');
  if (html.includes(os.homedir())) r.errors.push(`${path.basename(abs)} contains the local path ${os.homedir()}; the site is public, so rebuild without it`);
  const found = storagePrefixes(html);
  let prefix = o.storagePrefix || '';
  if (prefix && !found.includes(prefix)) r.errors.push(`--storage-prefix ${prefix} is not used by the page (it uses: ${found.join(', ') || 'none'})`);
  if (!prefix) {
    if (found.length === 1) prefix = found[0];
    else r.errors.push(`cannot tell the page's storage prefix (found: ${found.join(', ') || 'none'}); pass --storage-prefix`);
  }
  if (prefix === RESERVED_PREFIX) r.errors.push(`storage prefix "${RESERVED_PREFIX}" is reserved: the site wide settings key ${RESERVED_PREFIX}:site-prefs (Ask AI) belongs to no subject. Give the page another storagePrefix`);
  let m: Manifest = { version: 1, subjects: [] };
  try {
    m = readManifest(repo);
  } catch (e) {
    r.errors.push(String((e as Error).message));
  }
  if (prefix) {
    const owner = m.subjects.find((s) => s.storagePrefix === prefix && s.slug !== slug);
    if (owner) r.errors.push(`storage prefix "${prefix}" is already used by subject "${owner.slug}" (${owner.title}); every subject shares one origin, so two would overwrite each other's saved progress. Give this page another storagePrefix, or add it as "${owner.slug}" if it is a new edition of that subject`);
  }
  const old = m.subjects.find((s) => s.slug === slug);
  // A page of a course in parts links itself to the page before it (from the course config the page
  // carries), so the course is one card on the home page with no flag to remember.
  const course = pageCourse(html);
  const prev = course && course.index > 0 ? course.sites[course.index - 1] : undefined;
  if (course && course.index > 0 && !prev) r.errors.push(`${path.basename(abs)} is part ${course.index + 1} of the course "${course.name}", but its course config names no site folder for part ${course.index} (course.parts[${course.index - 1}].site, "../<slug>/")`);
  if (course && course.sites[course.index] && course.sites[course.index] !== slug) r.errors.push(`${path.basename(abs)} says its own site folder is "${course.sites[course.index]}" (course.parts[${course.index}].site), not "${slug}"; add it as "${course.sites[course.index]}" or fix notes.config.ts, or the part switch links break`);
  if (course && course.index === 0 && o.title.trim() !== course.name) r.errors.push(`${path.basename(abs)} is the first page of the course "${course.name}", so its card stands for the whole course: give it --title "${course.name}" and a --subtitle for the whole course (not "${o.title.trim()}")`);
  let continuesOpt = o.continues;
  if (prev) {
    if (continuesOpt !== undefined && continuesOpt !== prev) r.errors.push(`--continues ${continuesOpt}: the page is part ${course!.index + 1} of "${course!.name}" and follows "${prev}"; leave --continues out (it is set from the page)`);
    continuesOpt = prev;
  } else if (course && course.index === 0 && continuesOpt !== undefined && continuesOpt !== 'none' && continuesOpt !== '') r.errors.push(`--continues ${continuesOpt}: the page is the first part of "${course.name}" and continues nothing`);
  else if (course && course.index === 0) continuesOpt = 'none';
  const continues = continuesOpt === undefined ? old?.continues : continuesOpt === 'none' || continuesOpt === '' ? undefined : continuesOpt;
  if (continues !== undefined) {
    if (continues === slug) r.errors.push(`--continues ${continues}: a page cannot continue itself`);
    else if (!m.subjects.some((s) => s.slug === continues)) r.errors.push(`--continues ${continues}: no subject "${continues}" in docs/subjects.json (add the first page first)`);
    else if (m.subjects.some((s) => s.slug !== slug && s.continues === continues)) r.errors.push(`--continues ${continues}: another page already continues "${continues}"`);
  }
  if (old && prefix && old.storagePrefix !== prefix) r.warnings.push(`subject "${slug}" used storage prefix "${old.storagePrefix}"; the new page uses "${prefix}", so readers lose their saved progress`);
  if (r.errors.length) return r;

  const rel = `${slug}/index.html`;
  fs.mkdirSync(path.join(repo, 'docs', slug), { recursive: true });
  fs.copyFileSync(abs, path.join(repo, 'docs', rel));
  fs.chmodSync(path.join(repo, 'docs', rel), 0o644); // a plain file in git, whatever the source's mode
  const entry: Subject = { slug, title: o.title.trim(), subtitle: (o.subtitle || '').trim(), path: rel, bytes: buf.length, sha256: hash, updated: date, storagePrefix: prefix, source: path.basename(abs), ...(continues ? { continues } : {}) };
  m.subjects = [...m.subjects.filter((s) => s.slug !== slug), entry];
  writeManifest(repo, m);
  fs.writeFileSync(path.join(repo, 'docs', '.nojekyll'), '');
  writeHome(repo, m);
  r.notes.push(`${old ? 'updated' : 'added'} docs/${rel} sha256 ${hash} (${niceSize(buf.length)}), storage prefix ${prefix}`);
  return r;
}

export function removeSubject(repo: string, slug: string): Result {
  const r: Result = { errors: [], warnings: [], notes: [] };
  const m = readManifest(repo);
  if (!m.subjects.some((s) => s.slug === slug)) {
    r.errors.push(`no subject "${slug}" in docs/subjects.json`);
    return r;
  }
  const follower = m.subjects.find((s) => s.continues === slug);
  if (follower) {
    r.errors.push(`subject "${follower.slug}" continues "${slug}"; remove it first, or add it again with --continues none`);
    return r;
  }
  m.subjects = m.subjects.filter((s) => s.slug !== slug);
  fs.rmSync(path.join(repo, 'docs', slug), { recursive: true, force: true });
  writeManifest(repo, m);
  writeHome(repo, m);
  r.notes.push(`removed docs/${slug}/`);
  return r;
}

function walk(dir: string, out: string[]) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) out.push(p);
  }
}

/** Every manifest entry present with its hash, prefixes distinct, the home page current, no file too large, no course files tracked. */
export function checkSite(repo: string): Result {
  const r: Result = { errors: [], warnings: [], notes: [] };
  const docs = path.join(repo, 'docs');
  let m: Manifest;
  try {
    m = readManifest(repo);
  } catch (e) {
    r.errors.push(String((e as Error).message));
    return r;
  }
  if (!fs.existsSync(manifestFile(repo))) r.errors.push('docs/subjects.json is missing');
  if (!fs.existsSync(path.join(docs, '.nojekyll'))) r.errors.push('docs/.nojekyll is missing');
  const prefixes = new Map<string, string>();
  const slugs = new Set<string>();
  for (const s of m.subjects) {
    if (slugs.has(s.slug)) r.errors.push(`subject "${s.slug}" is listed twice`);
    slugs.add(s.slug);
    if (s.continues !== undefined) {
      if (s.continues === s.slug || !m.subjects.some((o) => o.slug === s.continues)) r.errors.push(`subject "${s.slug}" continues "${s.continues}", which is not another subject in docs/subjects.json`);
      if (m.subjects.filter((o) => o.continues === s.continues).length > 1) r.errors.push(`more than one subject continues "${s.continues}"`);
    }
    if (s.path !== `${s.slug}/index.html`) r.errors.push(`subject "${s.slug}": path ${s.path} is not ${s.slug}/index.html`);
    const f = path.join(docs, s.path);
    if (!fs.existsSync(f)) {
      r.errors.push(`subject "${s.slug}": docs/${s.path} is missing`);
      continue;
    }
    const buf = fs.readFileSync(f);
    const h = sha256(buf);
    if (h !== s.sha256) r.errors.push(`subject "${s.slug}": docs/${s.path} has sha256 ${h}, the manifest says ${s.sha256}`);
    if (buf.length !== s.bytes) r.errors.push(`subject "${s.slug}": docs/${s.path} has ${buf.length} bytes, the manifest says ${s.bytes}`);
    const html = buf.toString('utf8');
    const course = pageCourse(html);
    if (course && course.index > 0 && s.continues !== course.sites[course.index - 1]) r.errors.push(`subject "${s.slug}" is part ${course.index + 1} of the course "${course.name}" but is not linked to "${course.sites[course.index - 1]}", so the home page shows it as a card of its own: add it again with site.ts add (it links itself)`);
    if (course && course.index === 0 && s.title !== course.name) r.errors.push(`subject "${s.slug}" is the first page of the course "${course.name}" but its card says "${s.title}": add it again with --title "${course.name}" and a subtitle for the whole course`);
    const found = storagePrefixes(html);
    if (!found.includes(s.storagePrefix)) r.errors.push(`subject "${s.slug}": the page does not use its recorded storage prefix ${s.storagePrefix} (found: ${found.join(', ') || 'none'})`);
    const other = prefixes.get(s.storagePrefix);
    if (other) r.errors.push(`subjects "${other}" and "${s.slug}" share the storage prefix ${s.storagePrefix}`);
    prefixes.set(s.storagePrefix, s.slug);
    if (buf.toString('utf8').includes(os.homedir())) r.errors.push(`subject "${s.slug}": the page contains the local path ${os.homedir()}`);
    r.notes.push(`${s.slug}: ${niceSize(s.bytes)}, sha256 ${s.sha256.slice(0, 16)}..., prefix ${s.storagePrefix}, updated ${s.updated}`);
  }
  if (fs.existsSync(docs)) {
    // site.ts add is the only way a subject reaches docs/: anything else there is an error
    const allowed = new Set(['index.html', 'subjects.json', '.nojekyll', HELPER_ZIP, ...ICONS.map(([, to]) => to)]);
    for (const e of fs.readdirSync(docs, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (!slugs.has(e.name)) r.errors.push(`docs/${e.name}/ is not in docs/subjects.json (add subjects with site.ts add, remove them with site.ts remove)`);
        else for (const f of fs.readdirSync(path.join(docs, e.name))) if (f !== 'index.html') r.errors.push(`docs/${e.name}/${f} was not put there by site.ts add`);
      } else if (!allowed.has(e.name)) r.errors.push(`docs/${e.name} was not put there by site.ts`);
    }
    const idx = path.join(docs, 'index.html');
    if (!fs.existsSync(idx)) r.errors.push('docs/index.html is missing (site.ts render)');
    else if (fs.readFileSync(idx, 'utf8') !== renderIndex(m, subjectIcons(repo, m))) r.errors.push('docs/index.html is not the page the manifest gives (site.ts render)');
    for (const [, to] of ICONS) if (!fs.existsSync(path.join(repo, 'docs', to))) r.warnings.push(`docs/${to} is missing (site.ts render copies it from skill/assets/)`);
    const zip = helperZip();
    const zf = path.join(docs, HELPER_ZIP);
    if (zip && !fs.existsSync(zf)) r.errors.push(`docs/${HELPER_ZIP} is missing (site.ts render makes it from skill/helper-extension/)`);
    else if (zip && !fs.readFileSync(zf).equals(zip)) r.errors.push(`docs/${HELPER_ZIP} is not the zip of skill/helper-extension/ (site.ts render)`);
  } else r.errors.push('docs/ is missing');
  const files: string[] = [];
  walk(repo, files);
  for (const f of files) {
    const b = fs.statSync(f).size;
    const rel = path.relative(repo, f);
    if (b > HARD_LIMIT) r.errors.push(`${rel} is ${niceSize(b)}, over GitHub's 100 MB file limit`);
    else if (b > WARN_LIMIT) r.warnings.push(`${rel} is ${niceSize(b)}, over GitHub's 50 MB warning size`);
  }
  const g = spawnSync('git', ['-C', repo, 'ls-files'], { encoding: 'utf8' });
  if (g.status === 0) {
    const course = g.stdout.split('\n').filter((f) => /\.(pdf|pptx?|docx?|xlsx?|key)$/i.test(f));
    if (course.length) r.errors.push(`course files are tracked by git (never commit them): ${course.join(', ')}`);
  }
  return r;
}

/* ------------------------------------------------------------------ CLI */

function main() {
  const argv = process.argv.slice(2);
  const flags = new Map<string, string>();
  const pos: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) flags.set(argv[i], '');
      else flags.set(argv[i], argv[++i]);
    } else pos.push(argv[i]);
  }
  const usage = 'usage: site.ts add <slug> <released.html> --title "<title>" [--subtitle "<subtitle>"] [--expect <sha256>] [--storage-prefix <p>] [--date YYYY-MM-DD] [--continues <slug>|none] | check | list | render | remove <slug> | skill-url <https url>|none | repo-url <https url>|none | stats   [--repo <dir>]';
  const repo = flags.get('--repo') ? path.resolve(flags.get('--repo')!) : defaultRepo();
  if (!repo) {
    console.error('site.ts: no site repo found (the skill is not inside a repo with skill/ and docs/); pass --repo <dir>');
    process.exit(2);
  }
  const print = (r: Result) => {
    for (const n of r.notes) console.log(`ok    ${n}`);
    for (const w of r.warnings) console.log(`WARN  ${w}`);
    for (const e of r.errors) console.log(`ERROR ${e}`);
  };
  const [cmd, a, b] = pos;
  if (cmd === 'add') {
    if (!a || !b) {
      console.error(usage);
      process.exit(2);
    }
    const r = addSubject(repo, a, b, { title: flags.get('--title') || '', subtitle: flags.get('--subtitle'), expect: flags.get('--expect'), storagePrefix: flags.get('--storage-prefix'), date: flags.get('--date'), continues: flags.has('--continues') ? flags.get('--continues') || 'none' : undefined });
    print(r);
    if (r.errors.length) {
      console.log(`site.ts add: ${r.errors.length} error(s); nothing was written`);
      process.exit(1);
    }
    const c = checkSite(repo);
    for (const w of c.warnings) console.log(`WARN  ${w}`);
    for (const e of c.errors) console.log(`ERROR ${e}`);
    if (c.errors.length) process.exit(1);
    console.log(`next: commit and push the site (and the subject's project folder, if it changed):\n  cd ${JSON.stringify(repo)} && git add docs subjects/<folder> && git commit -m "notes: ${a} <what changed>" && git push`);
  } else if (cmd === 'remove') {
    if (!a) {
      console.error(usage);
      process.exit(2);
    }
    const r = removeSubject(repo, a);
    print(r);
    process.exit(r.errors.length ? 1 : 0);
  } else if (cmd === 'render') {
    fs.mkdirSync(path.join(repo, 'docs'), { recursive: true });
    writeHome(repo, readManifest(repo));
    fs.writeFileSync(path.join(repo, 'docs', '.nojekyll'), '');
    if (!fs.existsSync(manifestFile(repo))) writeManifest(repo, { version: 1, subjects: [] });
    console.log('ok    docs/index.html written');
  } else if (cmd === 'skill-url' || cmd === 'repo-url') {
    if (!a || (a !== 'none' && !/^https:\/\/[^\s"<>]+$/.test(a)) || DASHES.test(a)) {
      console.error(`usage: site.ts ${cmd} <https url> | none`);
      process.exit(2);
    }
    const m = readManifest(repo);
    const key = cmd === 'skill-url' ? 'skillUrl' : 'repoUrl';
    const what = cmd === 'skill-url' ? 'skill download' : 'repository';
    if (a === 'none') delete m[key];
    else m[key] = a;
    fs.mkdirSync(path.join(repo, 'docs'), { recursive: true });
    writeManifest(repo, m);
    writeHome(repo, m);
    console.log(a === 'none' ? `ok    the home page has no ${what} link` : `ok    the home page links the ${what} at ${a}`);
  } else if (cmd === 'stats') {
    const m = readManifest(repo);
    const slug = (m.repoUrl || m.skillUrl || '').match(/github\.com\/([^/]+\/[^/]+)/)?.[1];
    if (!slug) {
      console.error('site.ts stats: no GitHub repository in the manifest (site.ts repo-url or skill-url)');
      process.exit(2);
    }
    const gh = (q: string) => {
      const r = spawnSync('gh', ['api', '--paginate', q], { encoding: 'utf8' });
      if (r.status !== 0) throw new Error(`gh api ${q}: ${(r.stderr || r.error?.message || '').trim()}`);
      return JSON.parse(r.stdout.replace(/\]\s*\[/g, ','));
    };
    try {
      const rel = gh(`repos/${slug}/releases?per_page=100`) as { tag_name: string; published_at: string; assets: { name: string; download_count: number }[] }[];
      let total = 0;
      for (const x of rel) {
        const n = x.assets.filter((a) => a.name === 'study-notes-skill.zip').reduce((k, a) => k + a.download_count, 0);
        total += n;
        console.log(`${x.tag_name}\t${x.published_at.slice(0, 10)}\t${n} download${n === 1 ? '' : 's'}`);
      }
      console.log(`skill downloads, all releases: ${total}`);
      try {
        const v = gh(`repos/${slug}/traffic/views`), c = gh(`repos/${slug}/traffic/clones`);
        console.log(`repository, last 14 days: ${v.count} views (${v.uniques} people), ${c.count} clones (${c.uniques} unique)`);
      } catch {
        console.log('repository traffic: needs push access to the repository');
      }
    } catch (e) {
      console.error(`site.ts stats: ${(e as Error).message}`);
      process.exit(1);
    }
  } else if (cmd === 'list') {
    for (const s of readManifest(repo).subjects) console.log(`${s.slug}\t${s.title}\t${s.subtitle}\t${niceSize(s.bytes)}\t${s.updated}\t${s.storagePrefix}${s.continues ? `\tcontinues ${s.continues}` : ''}`);
  } else if (cmd === 'check') {
    const r = checkSite(repo);
    print(r);
    console.log(r.errors.length ? `site check: ${r.errors.length} error(s)` : `site check: ${readManifest(repo).subjects.length} subject(s), every check passed`);
    process.exit(r.errors.length ? 1 : 0);
  } else {
    console.error(usage);
    process.exit(2);
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) main();
