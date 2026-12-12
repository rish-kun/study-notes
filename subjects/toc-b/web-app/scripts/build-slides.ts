// Lecture slide assets. Run by hand with plain node (not part of npm run build,
// which must not need poppler):
//
//   node web-app/scripts/build-slides.ts               (WebP + index.json)
//   node web-app/scripts/build-slides.ts --previews    (also half size PNG previews
//        in <paths.ratings>/slides/preview/ for the writers and the audit reviewer)
//   node web-app/scripts/build-slides.ts --pdf-dir /x  (relative deck PDFs under /x
//        instead of config paths.decks)
//   node web-app/scripts/build-slides.ts --max-effort  (lossless at cwebp -z 9 from
//        the start: about 1.5 percent smaller, about 20 times slower)
//   node web-app/scripts/build-slides.ts --dark-meta   (only web-content/slides/dark.json,
//        from the existing index.json and WebPs: nothing is rendered or encoded,
//        index.json and the WebPs are not written; how an existing project gets
//        the file, and what to run after a notes.json or config change)
//   node web-app/scripts/build-slides.ts --dark-meta --dark-previews  (also contact
//        sheets in <paths.ratings>/slides/dark/<deck>-<n>.png: each slide as the
//        original, with the kept rectangles outlined, beside the dark version;
//        --dark-previews works with a full build too)
//
// Decks, page counts and target sizes come from the active project config
// (scripts/project-env.ts finds it). Output: <paths.content>/slides/.
// Uses only tools that are already installed: pdfinfo, pdftoppm, pdftotext,
// pdftohtml (poppler), cwebp and dwebp (dwebp ships with cwebp in libwebp).
//
// The instructor notes documents of config.sources with show 'link' are built
// the same way after the decks, into the same index.json ('N3-4' is page 4);
// index.json "decks" marks them kind 'pages' with their unit. The budget is
// slideBudgetMB + sourceBudgetMB together; the report gives a line for each.
//
// 1. pdftoppm renders every page of a deck at its config size
//    (deck.render, for example 1200 x 900 for 4:3, 1280 x 905 for A4 landscape);
//    the real PNG size is read back and stored per slide. A deck whose page
//    count differs from deck.pages is an error. A deck composed from several
//    files (deck.from) is rendered at the config width with each page keeping
//    its own shape. A page with /Rotate 90 or 270 gets the scale arguments
//    swapped (pdftoppm scales before it rotates), so it comes out at the
//    config size, not turned on its side. The decks render in parallel.
// 2. Per page, cwebp twice: lossless (-lossless -z 8) and lossy
//    (-q 75 -sharp_yuv -m 6); the smaller file is kept as
//    web-content/slides/L7-12.webp (keys have no zero padding). Speed: -z 9
//    took 1.2 to 1.8 s a page against 0.02 to 0.06 s for -z 8, for files
//    1.3 to 1.8 percent smaller (PPL, 51 pages, 2026-12-06), and every budget
//    step encodes every page again: the 246 page PPL build took 3 minutes.
//    -z 9 is used when a build would otherwise fail its budget (step 3), or
//    for every encode with --max-effort.
// 3. Over the budget, in steps until it fits: the lossy (photographic)
//    slides are encoded again at q68, q60, then q55, and the lossless (text)
//    slides with cwebp near lossless preprocessing at level 60, 40, then 20
//    (pixel values move by a few levels only; text edges stay sharp, SSIM
//    about 0.999). Still over at the last step: the lossless slides are encoded
//    once more at -z 9; still over: an error (next step by plan: a smaller
//    render width for the deck in the project config).
// 4. Slide text: page N of <paths.slideText>/<lecture>.txt (pdftotext -layout
//    of the whole deck, pages split by form feeds) when that file exists, else
//    one pdftotext -layout call for the whole deck. The text is cleaned by scripts/slide-text.ts,
//    font aware: pdftohtml -xml (poppler) says which font drew each run, a
//    Symbol font code becomes its character through the Adobe Symbol encoding
//    ("k \uF03E= 0" is "k >= 0", "\uF053" a capital sigma, "D" in a Symbol run
//    a capital delta), a dingbat at the start of a line is a bullet, the same
//    Latin 1 character in a text font stays itself (a pound sign), and dashes
//    become hyphens. A glyph whose meaning is not known is kept and listed in
//    the slide's "unknownGlyphs"; the report names those slides so a writer
//    compares their text with the image. The title is the first line that is
//    not a page number or a footer line of config.slideTitleIgnore.
// 5. Dark slide metadata (scripts/slide-dark.ts, ratings/pdf-dark/final/SPEC.md
//    1.4 and 4.1), unless config.slideDark is false: each shipped WebP is
//    decoded with dwebp, the PDF's picture boxes come from pdftohtml -xml, and
//    web-content/slides/dark.json gets per slide what the page must not
//    darken (pictures, panels that are already dark, or the whole slide).
//    Its "stamp" is the slide count and totalBytes of the index.json written
//    next, so check-content.ts (S10) sees a stale file. A failure here is
//    reported and the build still writes index.json.
// 6. web-content/slides/index.json (format below).
// 7. Prints per deck totals, the ten largest slides and every slide over 60 KB,
//    then the dark.json report.
//
// index.json:
//   {
//     "decks": { "L3": { "width": 1200, "height": 900, "count": 50 }, "L4": { ... },
//                "N3": { "width": 1000, "height": 1414, "count": 11, "kind": "pages", "unit": "M3" } },
//     "counts": { "L3": 50, "L4": 51, "L5": 89 },
//     "order": ["L3-1", ..., "L5-89"],
//     "totalBytes": 3000000,
//     "slides": {
//       "L7-12": { "key": "L7-12", "lec": "L7", "n": 12, "width": 1280, "height": 905,
//                  "file": "L7-12.webp", "title": "...", "text": "line\nline",
//                  "chars": 148, "bytes": 9120, "mode": "lossless", "q": 0, "nl": 100,
//                  "unknownGlyphs": ["U+F04D (MT-Extra)"] }   (only when there are any)
//     }
//   }

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import project, { projectEnv as ENV } from './active-project.ts';
import { buildDarkMeta } from './slide-dark.ts';
import { cleanSlideText, deckRunsAsync } from './slide-text.ts';

const run = promisify(execFile);

const ROOT = ENV.root;
const argAt = (name: string) => {
  const i = process.argv.indexOf(name);
  return i !== -1 ? process.argv[i + 1] : undefined;
};
const PDF_DIR = argAt('--pdf-dir') ? path.resolve(argAt('--pdf-dir')!) : ENV.decks;
const OUT = path.join(ENV.content, 'slides');
const PREVIEW = path.join(ENV.ratings, 'slides', 'preview');
const PREVIEWS = process.argv.includes('--previews');
const MAX_EFFORT = process.argv.includes('--max-effort');
const DARK_META = process.argv.includes('--dark-meta'); // only dark.json (step 5), from the existing index.json
const DARK_PREVIEWS = process.argv.includes('--dark-previews');
const DARK_ON = project.slideDark !== false;
const LL_Z = MAX_EFFORT ? '9' : '8'; // cwebp lossless effort (see step 2 of the header)

// Raw WebP budget (PLAN.md section 3.1): 3.6 MB keeps the single file under
// 8 MB; a project may set its own (config.slideBudgetMB).
const SLIDE_BUDGET = (project.slideBudgetMB ?? 3.6) * 1024 * 1024;
const SOURCES = (project.sources || []).filter((s) => s.show === 'link');
const PAGE_BUDGET = SOURCES.length ? (project.sourceBudgetMB ?? 0) * 1024 * 1024 : 0;
const BUDGET = SLIDE_BUDGET + PAGE_BUDGET;
const LOSSY_STEPS = [75, 68, 60, 55]; // quality steps for the lossy slides, used in order while over budget
const NEAR_STEPS = [100, 60, 40, 20]; // near lossless levels for the lossless slides, same steps (100 = exact)
const BIG = 60 * 1024; // slides above this are listed in the report

interface Deck { lec: string; pdf: string; pages: number; w: number; h: number; kind: 'slides' | 'pages'; unit: string; composed: boolean }
const DECKS: Deck[] = [
  ...project.lectures.map((l): Deck => ({
    lec: l.id, pdf: l.deck.pdf, pages: l.deck.pages, w: l.deck.render[0], h: l.deck.render[1], kind: 'slides', unit: l.id, composed: (l.deck.from?.length ?? 0) > 1,
  })),
  ...SOURCES.map((s): Deck => ({ lec: s.id, pdf: s.pdf, pages: s.pages, w: s.render[0], h: s.render[1], kind: 'pages', unit: s.unit, composed: false })),
];

export interface SlideEntry {
  key: string;
  lec: string;
  n: number;
  width: number;
  height: number;
  file: string;
  title: string;
  text: string;
  chars: number;
  bytes: number;
  mode: 'lossless' | 'lossy';
  q: number; // lossy quality used, 0 for lossless
  nl: number; // near lossless level of a lossless slide (100 = exact), 0 for lossy
  unknownGlyphs?: string[]; // glyphs kept as they are because their meaning is not known (slide-text.ts)
}

/* ------------------------------------------------------------ text */

// Cleaning lives in scripts/slide-text.ts (no project config needed, so its
// self-check scripts/slide-text.check.ts runs anywhere). Re-exported for callers.
export { cleanSlideText };

/* ------------------------------------------------------------ helpers */

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}

function pngSize(file: string): { w: number; h: number } {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

// Rotation of every page (pdfinfo "Page   12 rot:   90"). pdftoppm applies
// -scale-to-x and -scale-to-y to the page BEFORE its rotation, so a page
// turned by 90 or 270 degrees gets the two swapped (a letter page with
// /Rotate 90 in a landscape deck, Cloud L38 slides 1 to 42).
async function pageTurns(pdf: string, pages: number): Promise<boolean[]> {
  const { stdout } = await run('pdfinfo', ['-f', '1', '-l', String(pages), pdf], { maxBuffer: 64 * 1024 * 1024 });
  const turned = new Array<boolean>(pages).fill(false);
  for (const m of stdout.matchAll(/^Page\s+(\d+)\s+rot:\s+(\d+)/gm)) if (+m[1] >= 1 && +m[1] <= pages) turned[+m[1] - 1] = +m[2] % 180 !== 0;
  return turned;
}

async function pageCount(pdf: string): Promise<number> {
  const { stdout } = await run('pdfinfo', [pdf]);
  const m = /^Pages:\s+(\d+)/m.exec(stdout);
  if (!m) throw new Error(`pdfinfo: no page count for ${pdf}`);
  return +m[1];
}

// Footer and title page lines that are never a slide title: a page number,
// and the lines of config.slideTitleIgnore (course name, campus, author).
const FOOTER = [/^\d+$/, ...(project.slideTitleIgnore || []).map((s) => new RegExp(s, 'i'))];
export function slideTitleOf(lines: string[]): string {
  const t = lines.find((l) => !FOOTER.some((re) => re.test(l)));
  return (t ?? '').replace(/^[-*\s]+/, '').trim();
}

// Pages of src/<lecture>.txt (form feed separated), or null when absent.
function srcPages(lec: string): string[] | null {
  const p = path.join(ENV.slideText, `${lec}.txt`);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\f') : null;
}

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(2)} MB`;

/* ------------------------------------------------------------ main */

async function encodeLossy(png: string, out: string, q: number) {
  await run('cwebp', ['-quiet', '-q', String(q), '-sharp_yuv', '-m', '6', png, '-o', out]);
}

// --dark-meta: dark.json from the committed index.json and WebPs (step 5 alone).
async function darkMetaOnly() {
  if (project.readOnlyContent) throw new Error(`project ${project.id} sets readOnlyContent: build-slides would write into ${OUT}`);
  if (!DARK_ON) throw new Error(`project ${project.id} sets slideDark: false; there is no dark.json to make`);
  const idx = path.join(OUT, 'index.json');
  if (!fs.existsSync(idx)) throw new Error(`no ${idx}: run a full build (node web-app/scripts/build-slides.ts) first`);
  const index = JSON.parse(fs.readFileSync(idx, 'utf8'));
  if (!index.order?.length) throw new Error(`${idx} lists no slides; a project with no slides has no dark.json`);
  await buildDarkMeta({ previews: DARK_PREVIEWS, index, pdfOf: (deck) => {
    const d = DECKS.find((x) => x.lec === deck);
    return d ? path.resolve(PDF_DIR, d.pdf) : null;
  } });
}

async function main() {
  if (project.readOnlyContent) throw new Error(`project ${project.id} sets readOnlyContent: build-slides would write into ${OUT}`);
  // Always under /tmp with the project prefix (AGENTS.md: own tmp dirs per project).
  const tmp = fs.mkdtempSync(path.join('/tmp', `${project.tmpPrefix}-slides-`));
  fs.mkdirSync(OUT, { recursive: true });
  if (PREVIEWS) fs.mkdirSync(PREVIEW, { recursive: true });

  const entries: SlideEntry[] = [];
  const counts: Record<string, number> = {};
  const decks: Record<string, { width: number; height: number; count: number; kind?: 'pages'; unit?: string }> = {};
  const pngOf = new Map<string, string>(); // key -> rendered PNG (kept until the budget is met)

  // 1. render every deck (one pdftoppm each, decks in parallel), with its text and fonts
  const CPUS = Math.max(2, os.cpus().length);
  const jobs: { deck: Deck; n: number; png: string; file: string; raw: string; runs: Awaited<ReturnType<typeof deckRunsAsync>> }[] = [];
  await pool(DECKS, CPUS, async (deck) => {
    const pdf = path.resolve(PDF_DIR, deck.pdf);
    if (!fs.existsSync(pdf)) throw new Error(`missing ${pdf}`);
    const pages = await pageCount(pdf);
    if (pages !== deck.pages) throw new Error(`${deck.lec}: ${deck.pdf} has ${pages} pages, the project config says ${deck.pages}`);
    counts[deck.lec] = pages;
    const dir = path.join(tmp, deck.lec);
    fs.mkdirSync(dir);
    // Pages render in runs of the same rotation (usually one run, one pdftoppm call).
    // A composed deck keeps each segment's own page shape at the config width.
    const turns = await pageTurns(pdf, pages);
    const scale = (w: number, h: number, turned: boolean) => {
      const [x, y] = deck.composed ? [String(w), '-1'] : [String(w), String(h)];
      return turned ? ['-scale-to-x', y, '-scale-to-y', x] : ['-scale-to-x', x, '-scale-to-y', y];
    };
    const runsOfTurn: { a: number; b: number; turned: boolean }[] = [];
    turns.forEach((t, i) => {
      const last = runsOfTurn[runsOfTurn.length - 1];
      if (last && last.turned === t) last.b = i + 1;
      else runsOfTurn.push({ a: i + 1, b: i + 1, turned: t });
    });
    const render = async () => {
      for (const [g, r] of runsOfTurn.entries()) {
        const range = ['-f', String(r.a), '-l', String(r.b)];
        await run('pdftoppm', ['-png', ...range, ...scale(deck.w, deck.h, r.turned), pdf, path.join(dir, `g${g}`)]);
        if (PREVIEWS) await run('pdftoppm', ['-png', ...range, ...scale(Math.round(deck.w / 2), Math.round(deck.h / 2), r.turned), pdf, path.join(dir, `v${g}`)]);
      }
    };
    const src = srcPages(deck.lec);
    const [runs, text] = await Promise.all([
      deckRunsAsync(pdf),
      // src/<id>.txt when it has every page, else one pdftotext call for the whole deck
      src && src.length >= pages ? src : run('pdftotext', ['-layout', '-enc', 'UTF-8', pdf, '-'], { maxBuffer: 512 * 1024 * 1024 }).then((r) => r.stdout.split('\f')),
      render(),
    ]);
    if (!runs) console.log(`warn  ${deck.lec}: pdftohtml gave no font information; Symbol glyphs stay unmapped and private use characters inside a line are flagged`);
    // pdftoppm names a page <prefix>-<page number>, zero padded
    const byPage = new Map<number, string>();
    for (const f of fs.readdirSync(dir)) {
      const m = /^g\d+-0*(\d+)\.png$/.exec(f);
      if (m) byPage.set(+m[1], f);
    }
    if (byPage.size !== pages) throw new Error(`${deck.lec}: expected ${pages} pages, rendered ${byPage.size}`);
    for (let n = 1; n <= pages; n++) {
      const f = byPage.get(n);
      if (!f) throw new Error(`${deck.lec}: page ${n} was not rendered`);
      jobs.push({ deck, n, png: path.join(dir, f), file: f, raw: text[n - 1], runs });
    }
  });

  // 2. and 4. per page: both encodings (keep the smaller) and the cleaned text
  await pool(jobs, CPUS, async ({ deck, n, png, file, raw, runs }) => {
    const dir = path.dirname(png);
    const key = `${deck.lec}-${n}`;
    const size = pngSize(png); // the real size is what the app gets
    if (size.w !== deck.w || (!deck.composed && size.h !== deck.h)) {
      console.log(`warn  ${key}: rendered ${size.w} x ${size.h}, config asks ${deck.w} x ${deck.h}; storing the real size`);
    }
    pngOf.set(key, png);

    const ll = path.join(dir, `${key}.ll.webp`);
    const ly = path.join(dir, `${key}.q${LOSSY_STEPS[0]}.webp`);
    await Promise.all([run('cwebp', ['-quiet', '-lossless', '-z', LL_Z, png, '-o', ll]), encodeLossy(png, ly, LOSSY_STEPS[0])]);
    const llBytes = fs.statSync(ll).size;
    const lyBytes = fs.statSync(ly).size;
    const mode = llBytes <= lyBytes ? 'lossless' : 'lossy';
    const bytes = Math.min(llBytes, lyBytes);
    fs.copyFileSync(mode === 'lossless' ? ll : ly, path.join(OUT, `${key}.webp`));

    if (PREVIEWS) {
      const v = path.join(dir, file.replace(/^g/, 'v'));
      fs.copyFileSync(v, path.join(PREVIEW, `${key}.png`));
    }

    const { lines, unknown } = cleanSlideText(raw, runs?.get(n));
    const text = lines.join('\n');
    entries.push({
      key, lec: deck.lec, n, width: size.w, height: size.h, file: `${key}.webp`,
      title: slideTitleOf(lines), text, chars: text.replace(/\s/g, '').length, bytes, mode,
      q: mode === 'lossy' ? LOSSY_STEPS[0] : 0,
      nl: mode === 'lossy' ? 0 : 100,
      ...(unknown.length ? { unknownGlyphs: unknown } : {}),
    });
  });

  const lecOrder = new Map(DECKS.map((d, i) => [d.lec, i] as const));
  const counted = { ...counts }; // filled as the decks finished; the report and index.json keep config order
  for (const k of Object.keys(counts)) delete counts[k];
  for (const d of DECKS) counts[d.lec] = counted[d.lec];
  entries.sort((a, b) => (lecOrder.get(a.lec)! - lecOrder.get(b.lec)!) || a.n - b.n);
  const keys = new Set(entries.map((e) => e.key));
  for (const d of DECKS) {
    const own = entries.filter((e) => e.lec === d.lec);
    decks[d.lec] = { width: own[0]?.width ?? d.w, height: own[0]?.height ?? d.h, count: own.length, ...(d.kind === 'pages' ? { kind: 'pages', unit: d.unit } : {}) };
  }

  // 3. budget: step the lossy and the lossless slides down while over
  let total = entries.reduce((s, e) => s + e.bytes, 0);
  for (let step = 1; step < LOSSY_STEPS.length; step++) {
    if (total <= BUDGET) break;
    const q = LOSSY_STEPS[step];
    const nl = NEAR_STEPS[step];
    console.log(`  over budget at ${mb(total)}: lossy slides again at q${q}, lossless slides at near lossless ${nl}`);
    await pool(entries, Math.max(2, os.cpus().length), async (e) => {
      const out = path.join(tmp, `${e.key}.s${step}.webp`);
      if (e.mode === 'lossy') await encodeLossy(pngOf.get(e.key)!, out, q);
      else await run('cwebp', ['-quiet', '-lossless', '-z', LL_Z, '-near_lossless', String(nl), pngOf.get(e.key)!, '-o', out]);
      const b = fs.statSync(out).size;
      if (b < e.bytes) {
        fs.copyFileSync(out, path.join(OUT, `${e.key}.webp`));
        e.bytes = b;
        if (e.mode === 'lossy') e.q = q;
        else e.nl = nl;
      }
    });
    total = entries.reduce((s, e) => s + e.bytes, 0);
  }
  // Still over at the last step: the slow lossless effort once, before giving up.
  if (total > BUDGET && !MAX_EFFORT) {
    console.log(`  over budget at ${mb(total)}: lossless slides again at cwebp -z 9 (slow)`);
    await pool(entries.filter((e) => e.mode === 'lossless'), Math.max(2, os.cpus().length), async (e) => {
      const out = path.join(tmp, `${e.key}.z9.webp`);
      await run('cwebp', ['-quiet', '-lossless', '-z', '9', ...(e.nl < 100 ? ['-near_lossless', String(e.nl)] : []), pngOf.get(e.key)!, '-o', out]);
      const b = fs.statSync(out).size;
      if (b < e.bytes) {
        fs.copyFileSync(out, path.join(OUT, `${e.key}.webp`));
        e.bytes = b;
      }
    });
    total = entries.reduce((s, e) => s + e.bytes, 0);
  }

  // Remove stale outputs (a deck that lost pages).
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.webp') && !keys.has(f.slice(0, -5))) fs.rmSync(path.join(OUT, f));
  }
  if (PREVIEWS) {
    for (const f of fs.readdirSync(PREVIEW)) {
      if (f.endsWith('.png') && !keys.has(f.slice(0, -4))) fs.rmSync(path.join(PREVIEW, f));
    }
  }

  const index = {
    decks,
    counts,
    order: entries.map((e) => e.key),
    totalBytes: total,
    slides: Object.fromEntries(entries.map((e) => [e.key, e])),
  };
  // 5. dark.json, from the WebPs just written and the index about to be written
  const darkReport: string[] = [];
  if (DARK_ON && entries.length) {
    try {
      await buildDarkMeta({ previews: DARK_PREVIEWS, index, log: (l) => darkReport.push(l), pdfOf: (deck) => {
        const d = DECKS.find((x) => x.lec === deck);
        return d ? path.resolve(PDF_DIR, d.pdf) : null;
      } });
    } catch (e) {
      darkReport.push(`ERROR dark.json was not written (${e instanceof Error ? e.message : String(e)}); run node web-app/scripts/build-slides.ts --dark-meta after fixing it`);
      process.exitCode = 1;
    }
  } else if (!DARK_ON) darkReport.push('  dark: config slideDark is false, no dark.json');
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1) + '\n');
  fs.rmSync(tmp, { recursive: true, force: true });

  // 6. report
  const sizes = entries.map((e) => e.bytes).sort((a, b) => a - b);
  const pct = (p: number) => sizes[Math.min(sizes.length - 1, Math.floor(p * sizes.length))];
  const lossless = entries.filter((e) => e.mode === 'lossless').length;
  const qs = [...new Set(entries.filter((e) => e.mode === 'lossy').map((e) => e.q))].sort((a, b) => b - a);
  const nls = [...new Set(entries.filter((e) => e.mode === 'lossless').map((e) => e.nl))].sort((a, b) => b - a);
  const indexBytes = fs.statSync(path.join(OUT, 'index.json')).size;
  console.log(`slides: ${entries.length} (${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')})`);
  for (const [lec, d] of Object.entries(decks)) {
    const own = entries.filter((e) => e.lec === lec);
    const t = own.reduce((s, e) => s + e.bytes, 0);
    const ly = own.filter((e) => e.mode === 'lossy').length;
    console.log(`  ${lec}: ${d.count} slides at ${d.width} x ${d.height} (aspect ${(d.width / d.height).toFixed(4)}), ${mb(t)}, ${own.length - ly} lossless, ${ly} lossy`);
  }
  console.log(
    `  modes: ${lossless} lossless (near lossless level ${nls.join(', ')}; 100 = exact), ${entries.length - lossless} lossy${qs.length ? ` (q ${qs.join(', ')})` : ''}`,
  );
  console.log(`  per slide: median ${kb(pct(0.5))}, p90 ${kb(pct(0.9))}, max ${kb(sizes[sizes.length - 1])}`);
  console.log(`  total WebP: ${mb(total)} (${total} bytes) of ${mb(BUDGET)} budget, as base64 about ${mb(Math.ceil(total / 3) * 4)}`);
  if (SOURCES.length) {
    const kindOf = new Map(DECKS.map((d) => [d.lec, d.kind] as const));
    const t = (k: string) => entries.filter((e) => kindOf.get(e.lec) === k).reduce((s, e) => s + e.bytes, 0);
    // the two shares are reported; the total decides (one set of quality steps for every page)
    const share = (n: number, of: number) => `${mb(n)} of ${mb(of)}${n > of ? ', over its share' : ''}`;
    console.log(`    deck slides: ${share(t('slides'), SLIDE_BUDGET)} (slideBudgetMB)`);
    console.log(`    source pages (${SOURCES.map((x) => x.id).join(', ')}): ${share(t('pages'), PAGE_BUDGET)} (sourceBudgetMB)`);
  }
  console.log(`  index.json: ${kb(indexBytes)}`);
  const largest = [...entries].sort((a, b) => b.bytes - a.bytes);
  console.log(`  ten largest: ${largest.slice(0, 10).map((e) => `${e.key} ${kb(e.bytes)} ${e.mode === 'lossy' ? `q${e.q}` : `lossless nl${e.nl}`}`).join(', ')}`);
  const big = largest.filter((e) => e.bytes > BIG);
  console.log(`  over 60 KB (${big.length}): ${big.map((e) => `${e.key} ${kb(e.bytes)}`).join(', ') || 'none'}`);
  // one line for the decks, one per source document (a page with no text layer is a scan: writers read its image)
  const sparseLine = (what: string, own: SlideEntry[]) => {
    const sparse = own.filter((e) => e.chars < 40).map((e) => e.key);
    console.log(`  ${what} with under 40 characters of text (${sparse.length}): ${sparse.join(' ') || 'none'}`);
  };
  const slideDecks = new Set(DECKS.filter((d) => d.kind === 'slides').map((d) => d.lec));
  sparseLine('slides', entries.filter((e) => slideDecks.has(e.lec)));
  for (const x of SOURCES) sparseLine(`pages of ${x.id} (${x.label})`, entries.filter((e) => e.lec === x.id));
  const odd = entries.filter((e) => e.unknownGlyphs?.length);
  console.log(`  slides with unmapped glyphs, compare their text with the image (${odd.length}): ${odd.map((e) => `${e.key} [${e.unknownGlyphs!.join(', ')}]`).join('; ') || 'none'}`);
  if (PREVIEWS) console.log(`  previews: ${path.relative(ROOT, PREVIEW)}/ (half size PNG, same aspect)`);
  for (const l of darkReport) console.log(l);
  if (total > BUDGET) {
    console.log(`ERROR total WebP ${mb(total)} exceeds the budget of ${mb(BUDGET)} even at q${LOSSY_STEPS[LOSSY_STEPS.length - 1]} and near lossless ${NEAR_STEPS[NEAR_STEPS.length - 1]}; lower a deck's render width in the project config`);
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  (DARK_META ? darkMetaOnly() : main()).catch((e) => {
    console.error(`ERROR ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  });
}
