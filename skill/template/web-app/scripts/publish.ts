// Publish the single file notes page to <paths.output>/<output.html> of the
// active project (scripts/project-env.ts finds the config).
//
//   node web-app/scripts/publish.ts --expect <QA sha256>
//        run every check, build, and copy only when the build's sha256 equals
//        the QA build's (the file the browser tester passed). Refused without
//        --expect, and refused on a mismatch BEFORE the published file is touched
//   node web-app/scripts/publish.ts --dry-run   run every check and build, copy nothing;
//        a failed step is reported and the remaining steps still run, so one
//        run lists every problem (exit 1 if any step failed). A new scaffold
//        whose only errors are slide coverage (S3) and totals, with no "##"
//        section written, ends with "dry run: no content yet." (still exit 1)
//   node web-app/scripts/publish.ts [--dry-run] --serve-copy /tmp/<dir>
//        also, when every step passed, copy that exact built file into
//        /tmp/<dir>/<output.html> for browser QA (the folder must be under
//        /tmp and empty apart from an earlier copy of the same file), then
//        print its sha256, which must equal the build line's
//
//   node web-app/scripts/publish.ts --ci-out <dir>
//        the build of the "Build site" GitHub workflow (only with GITHUB_ACTIONS=true,
//        or NOTES_CI=1 to test the workflow's steps on a machine): every gate of a
//        real publish, then the copy to <dir>/<output.html> instead of
//        paths.output. --expect is not needed: when the project has a
//        qa.sha256 file (the hash browser QA passed), the build is compared with
//        it and a mismatch is a WARN line (builds are deterministic, so it means
//        the sources changed after QA). It prints "published ... sha256 <hex>".
//
//   node web-app/scripts/publish.ts --qa-facts
//        build nothing; print what the browser checklist (UI_ACCEPTANCE.md)
//        must use for THIS project: storage prefix and every key, deck sizes
//        and aspects, the first unit, the figures in reading order with their
//        aspect, wide-strip and near-square candidates, whether there are
//        nine figures for the pin-limit checks, the dark slide facts
//        (from web-content/slides/dark.json: a slide kept whole, one with a
//        kept picture and a cut, one with a dark panel), and the section pin
//        facts (scripts/pin-markers.ts pinFacts: the stretches <ownpin>,
//        <farpin>, <adjpins> and <chain> of the browser checks 97 to 120), and
//        the Ask AI facts (scripts/ask-facts.ts: the site settings key, the
//        "Edit the prompt" link and the passages <askslide>, <asktwo>,
//        <asknotes>, <askmath> and <asktable> of the checks 145 on)
//
// Every run that builds prints the built file and its hash on one line:
//   build <abs path of the built index.html> sha256 <64 hex> <bytes> bytes
// Each run builds into its own new folder /tmp/<tmpPrefix>-build-publish-XXXXXX
// (two runs, or two projects that share a tmp prefix, never empty each
// other's build) and removes it when it ends: the published file and the
// --serve-copy file are the copies to keep.
// a real publish then prints "published <target> sha256 <hex>" after checking
// that the copy has the same hash, and --serve-copy prints
// "serve copy <file> sha256 <hex>". Record the hash with the release: the
// file the tester opened and the published file are the same file exactly
// when their hashes match.
//
// It refuses to copy unless all of these pass in this same invocation:
//   0. (projects with config.merge) a note whether the merged sources changed
//      since the last scripts/sync-sources.ts (a note, not a failure)
//   1. tests and self-checks: scripts/test-slide-markers.ts,
//      scripts/test-pin-markers.ts and scripts/pin-markers.check.ts (when
//      present), scripts/explain-checks.check.ts, scripts/slide-text.check.ts,
//      scripts/intake-rules.check.ts, scripts/subject-icon.check.ts, src/lib/jumpSettle.check.ts, src/lib/panel.check.ts (and,
//      when present, src/lib/pinFit.check.ts, courseCore.check.ts, searchNorm.check.ts,
//      recapEcho.check.ts, widgetMemoryCore.check.ts, sectionPinsCore.check.ts, keys.check.ts, askCore.check.ts, parserText.check.ts and tryHash.check.ts), the dark slide checks
//      (src/lib/slideDark.check.ts, scripts/slide-dark.check.ts, and
//      src/lib/slideTone.check.ts, src/lib/slideDarkUrl.check.ts and
//      src/lib/slidePixels.check.ts when present), the theme tests
//      (src/lib/themes.check.ts when present), config.checks.selfChecks and
//      every *.check.ts in the widget pack folders
//   2. node scripts/check-content.ts --strict --slides with 0 errors
//   3. the dash scan over everything this project writes
//   4. a fresh vite build into /tmp/<tmpPrefix>-build-publish, then the built
//      file checks: one file, under config.maxHtmlMB (default 8.0 MB), the
//      configured page title, the subject's badged icon (config.iconBadge, or
//      the subject title's initials: scripts/subject-icon.ts), storage keys
//      under the configured prefix only (and, with Ask AI, the one site wide
//      key study-notes:site-prefs and no other "study-notes:" key),
//      no external script or stylesheet, no local path (the home folder, the
//      project folder or the folder of any deck or source PDF)
// The other .html files in the output folder are hashed before and after the
// copy and must come out byte identical. HTML only: there is no PDF step.
// Graphs (ratings/graphs/SPEC.md 9.1 and 12): step 1 also runs the graph
// check files (src/lib/graphExpr, graphSpec, graphScale, graphDraw and
// graphLookCore .check.ts, scripts/graph-checks.check.ts) when present; step
// 4 checks that the page carries the graph renderer exactly when a part file
// has a :::graph; --qa-facts prints the graph line (scripts/graph-checks.ts graphFacts).

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import project, { projectEnv as ENV } from './active-project.ts';
import { pinFacts } from './pin-markers.ts';
import { graphFacts } from './graph-checks.ts';
import { askFacts } from './ask-facts.ts';
import { badgeIndexHtml, badgeProblem, pageIconBase64, projectBadge, subjectTitle } from './subject-icon.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB_APP = path.resolve(HERE, '..');
const ROOT = ENV.root;
const DRY = process.argv.includes('--dry-run');
const SERVE_AT = process.argv.indexOf('--serve-copy');
const SERVE_DIR = SERVE_AT === -1 ? '' : path.resolve(process.argv[SERVE_AT + 1] || '');
const EXPECT_AT = process.argv.indexOf('--expect');
const EXPECT = EXPECT_AT === -1 ? '' : (process.argv[EXPECT_AT + 1] || '').toLowerCase();
const CI_AT = process.argv.indexOf('--ci-out');
const CI_OUT = CI_AT === -1 ? '' : path.resolve(process.argv[CI_AT + 1] || '');
let OUT_DIR = ''; // made at the build step (finding 11 of the 2026-12-06 review: one folder per run)
const MAX_MB = project.maxHtmlMB ?? 8.0;
const MAX_BYTES = MAX_MB * 1024 * 1024;
const OUTPUT_DIR = CI_OUT || ENV.outputDir;
const target = CI_OUT ? path.join(CI_OUT, project.output.html) : ENV.outputFile;

const fail = (msg: string): never => {
  console.log(`REFUSED ${msg}`);
  process.exit(1);
};
// A failed check: fatal on a real publish; in a dry run it is recorded and the
// run goes on, so every problem shows up at once.
const failures: string[] = [];
const soft = (msg: string): void => {
  if (!DRY) fail(msg);
  console.log(`FAIL  ${msg}`);
  failures.push(msg);
};
const relRoot = (p: string) => {
  const r = path.relative(ROOT, p);
  return r.startsWith('..') ? p : r;
};

/* ------------------------------------------------------------ guards */

if (!/^[A-Za-z0-9._-]+\.html$/.test(project.output.html)) fail(`output.html must be a plain file name ending in .html, got "${project.output.html}"`);
if (!/^[a-z0-9][a-z0-9-]*$/.test(project.tmpPrefix)) fail(`tmpPrefix must be lower case letters, digits and hyphens, got "${project.tmpPrefix}"`);
if (CI_AT !== -1) {
  const arg = process.argv[CI_AT + 1];
  if (!arg || arg.startsWith('--')) fail('--ci-out needs a folder');
  if (process.env.GITHUB_ACTIONS !== 'true' && process.env.NOTES_CI !== '1') fail('--ci-out is the GitHub workflow build (GITHUB_ACTIONS=true, or NOTES_CI=1 to test its steps); a local release uses --expect <QA sha256>');
  if (DRY) fail('--ci-out is a release build; it does not combine with --dry-run');
  fs.mkdirSync(CI_OUT, { recursive: true });
}
if (project.iconBadge !== undefined) {
  const p = badgeProblem(project.iconBadge);
  if (p) fail(`${p} (config iconBadge; leave it out for the initials of "${subjectTitle(project)}")`);
}
const BADGE = projectBadge(project);
if (path.dirname(target) !== OUTPUT_DIR) fail(`unexpected target ${target}`);
if (!DRY && !fs.existsSync(OUTPUT_DIR)) fail(`the output folder ${OUTPUT_DIR} does not exist (config paths.output)`);
if (SERVE_AT !== -1) {
  const arg = process.argv[SERVE_AT + 1];
  if (!arg || arg.startsWith('--')) fail('--serve-copy needs a folder, for example --serve-copy /tmp/<project>-qa');
  if (!/^\/(private\/)?tmp\/[^/]/.test(SERVE_DIR)) fail(`--serve-copy folder must be under /tmp, got ${SERVE_DIR}`);
  const extra = fs.existsSync(SERVE_DIR) ? fs.readdirSync(SERVE_DIR).filter((f) => f !== project.output.html) : [];
  if (extra.length) fail(`--serve-copy folder ${SERVE_DIR} must hold nothing but ${project.output.html}; found ${extra.slice(0, 5).join(', ')}`);
}
if (EXPECT_AT !== -1 && !/^[0-9a-f]{64}$/.test(EXPECT)) fail('--expect needs the 64 hex sha256 of the QA build ("build ... sha256" line of the QA dry run)');
const QA_FACTS = process.argv.includes('--qa-facts');
if (!DRY && !QA_FACTS && !EXPECT && !CI_OUT) fail('a real publish needs --expect <sha256 of the QA build>: the published file must be the file the browser tester passed (SKILL.md step 9)');
const sha256 = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
console.log(`note  project ${project.id} (${ENV.file}), target ${target}`);

/* ------------------------------------------------------------ --qa-facts */

function svgAspect(f: string): number | null {
  if (!fs.existsSync(f)) return null;
  const head = fs.readFileSync(f, 'utf8').slice(0, 2000);
  const w = /\bwidth="([\d.]+)/.exec(head)?.[1];
  const h = /\bheight="([\d.]+)/.exec(head)?.[1];
  if (w && h && +h > 0) return +w / +h;
  const vb = /viewBox="[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/.exec(head);
  return vb && +vb[2] > 0 ? +vb[1] / +vb[2] : null;
}
if (process.argv.includes('--qa-facts')) {
  const P = project.storagePrefix;
  console.log(`qa    storage prefix ${P}: keys ${P}:v1, ${P}:scroll, ${P}:scroll-lec, ${P}:sol, ${P}:pins, ${P}:panel, ${P}:figdark, ${P}:slidetone, ${P}:slideorig, ${P}:slidehint, ${P}:study*, ${P}:slidelink*, ${P}:widgets, ${P}:hint-study-slide; channel ${P}-slides. Clear only these.`);
  // a course split over several pages shares settings and the slides window between its parts (src/lib/courseCore.ts)
  const C = project.course;
  if (C && Array.isArray(C.parts) && C.parts.length > 1) {
    const cid = C.id || String(C.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    const others = C.parts.filter((_, i) => i !== C.index).map((x) => `${x.label} (${x.site}, ${x.file})`).join(', ');
    console.log(`qa    course "${cid}", this page is ${C.parts[C.index]?.label ?? '?'} of ${C.parts.length}: shared settings (with the theme and the reader's last light and dark theme, Slide colours and its one time line) in localStorage ${cid}:course-prefs, the slides window flag in sessionStorage ${cid}:course-deck. Clear both with the prefix keys. Other parts: ${others}; the course checks need them served from the same origin (UI_ACCEPTANCE.md, "Course parts")`);
  } else console.log('qa    no course (config.course): the course part checks are not applicable');
  const idxFile = path.join(ENV.content, 'slides', 'index.json');
  const decks: Record<string, { width: number; height: number; count: number }> = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')).decks ?? {} : {};
  for (const l of project.lectures) {
    const d = decks[l.id];
    console.log(`qa    deck ${l.id} "${l.label ?? l.id}": ${d ? `${d.width} x ${d.height}, aspect ${(d.width / d.height).toFixed(4)}, ${d.count} slides` : 'no slide index yet'}`);
  }
  console.log(`qa    page icon badge "${BADGE}" (${project.iconBadge !== undefined ? 'config iconBadge' : `initials of "${subjectTitle(project)}"`}), the same on every part of the course`);
  const first = project.lectures[0];
  console.log(`qa    first unit: ${first ? `${first.id} ("${first.label ?? first.id}"), the label a pinned figure's head shows` : 'none'}`);
  const figs: { id: string; part: string; aspect: number | null }[] = [];
  for (const part of project.parts) {
    const f = path.join(ENV.content, `${part.file}.md`);
    if (!fs.existsSync(f)) continue;
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/^\s{0,3}:::+\s*diagram\s+(\S+)/gm)) figs.push({ id: m[1], part: part.file, aspect: svgAspect(path.join(ENV.content, 'diagrams', `${m[1]}.svg`)) });
  }
  const fmt = (x: { id: string; aspect: number | null }) => `${x.id} (${x.aspect ? x.aspect.toFixed(2) : '?'})`;
  console.log(`qa    figures in reading order (${figs.length}): ${figs.slice(0, 12).map(fmt).join(', ')}${figs.length > 12 ? ', ...' : ''}`);
  const wide = figs.filter((x) => (x.aspect ?? 0) >= 2.5);
  const square = figs.filter((x) => x.aspect !== null && x.aspect >= 0.8 && x.aspect <= 1.25);
  console.log(`qa    wide strip candidates, aspect 2.5 or more (Fill height is decided from the stage size by src/lib/pinFit.ts fitOne): ${wide.slice(0, 5).map(fmt).join(', ') || 'none: report the Fill height check as not applicable'}`);
  console.log(`qa    near square candidates, aspect 0.8 to 1.25 (expect no Fill height): ${square.slice(0, 5).map(fmt).join(', ') || 'none: report that check as not applicable'}`);
  console.log(
    figs.length >= 9
      ? 'qa    nine or more figures: the pin limit checks run on this build'
      : `qa    only ${figs.length} figure(s): checks that need more (three: 36, 43, 44, 47; five: 46; eight: 41; nine: 42) run on a multi-pin fixture build (UI_ACCEPTANCE.md, "Small projects") or are reported not checked`,
  );
  // source pages (config.sources shown as 'link'): the links that open them, for the A12 checks
  const srcIds = (project.sources || []).filter((x) => x.show === 'link').map((x) => x.id);
  if (srcIds.length) {
    const re = new RegExp(String.raw`\]\(#slide:((?:${srcIds.join('|')})-\d+)\)`, 'g');
    const links: string[] = [];
    for (const part of project.parts) {
      const f = path.join(ENV.content, `${part.file}.md`);
      if (fs.existsSync(f)) for (const m of fs.readFileSync(f, 'utf8').matchAll(re)) links.push(`${m[1]} (${part.file})`);
    }
    const pd = srcIds.map((id) => decks[id]).find(Boolean);
    console.log(`qa    source pages ${srcIds.join(', ')}${pd ? ` at ${pd.width} x ${pd.height}` : ''}; links that open one (checks 58 to 61): ${links.slice(0, 5).join(', ') || 'none yet: report checks 58 to 61 as not applicable'}`);
  } else console.log('qa    no source pages (config.sources): checks 58 to 61 are not applicable');
  // dark slides and the slide colours (checks 79 to 96 and 121 to 144): the
  // slides to use for <keepslide>, <imgslide> and <boxslide>
  const darkFile = path.join(ENV.content, 'slides', 'dark.json');
  if (project.slideDark === false) console.log('qa    dark slides: off (config slideDark: false); checks 79 to 96 are not applicable, and checks 121 to 144 run without the four dark slide colours (check 141 applies)');
  else if (!fs.existsSync(darkFile)) console.log('qa    dark slides: no web-content/slides/dark.json yet (run node web-app/scripts/build-slides.ts --dark-meta); keepslide none, imgslide none, boxslide none');
  else {
    const plans: Record<string, 'keep' | { img?: number[][]; cut?: number[][]; box?: number[][] }> = JSON.parse(fs.readFileSync(darkFile, 'utf8')).slides ?? {};
    const all = Object.entries(plans);
    const keep = all.find(([, p]) => p === 'keep')?.[0];
    const rects = (p: (typeof all)[number][1], k: 'img' | 'cut' | 'box') => (p === 'keep' ? [] : p[k] ?? []);
    const img = all.find(([, p]) => rects(p, 'cut').length)?.[0] ?? all.find(([, p]) => rects(p, 'img').length > 1)?.[0];
    // the slide with the most dark panels (a table with dark header rows), the first of equals
    const boxed = all.filter(([, p]) => rects(p, 'box').length).sort((a, b) => rects(b[1], 'box').length - rects(a[1], 'box').length);
    console.log(`qa    dark slides (checks 79 to 96 and 121 to 144): keepslide ${keep ?? 'none'} (kept whole), imgslide ${img ?? 'none'} (a kept picture${img && rects(plans[img], 'cut').length ? ' and a cut' : ''}), boxslide ${boxed[0]?.[0] ?? 'none'} (a dark panel); a slide with coloured fills is not recorded by the build: pick one from the --dark-previews sheets, or report check 83's fill half as not applicable`);
  }
  // section pins (checks 97 to 120): the stretches of the browser checks, from the part files
  const pinParts = project.parts.map((p) => `${p.file}.md`).filter((f) => fs.existsSync(path.join(ENV.content, f)));
  const pins = pinFacts(pinParts.map((f) => ({ file: f, text: fs.readFileSync(path.join(ENV.content, f), 'utf8') })));
  console.log(`qa    section pins: ${pins ?? 'none (checks 97 to 120 run on the section pin fixture, or are not applicable)'}`);
  // Ask AI about a selection (checks 145 on): the site key, the prompt link and five passages
  if (fs.existsSync(path.join(WEB_APP, 'src/lib/askCore.ts'))) for (const line of askFacts(project, ENV.content)) console.log(line);
  // graphs (checks 175 on): <gfn>, <gdata>, <gbars>, <gpin> of this project, or the fixture
  const graphs = graphFacts(pinParts.map((f) => ({ file: f, text: fs.readFileSync(path.join(ENV.content, f), 'utf8') })));
  console.log(`qa    graphs: ${graphs ? `${graphs}; Graph colours under ${P}:graphlook (with a course, the section graph of the course preferences)` : 'none (the graph checks run on the graph fixture, or are not applicable; the no-graph check applies to this page)'}`);
  console.log(`qa    output ${target}${fs.existsSync(target) ? ' (a published file exists: compare layout rects with it)' : ' (no published file yet: the "equal to the published file" comparisons are not applicable; record the rects for the next edition)'}`);
  process.exit(0);
}

/* ------------------------------------------------------------ runner */

function step(name: string, cmd: string, args: string[]): string {
  const r = spawnSync(cmd, args, { cwd: WEB_APP, encoding: 'utf8', env: process.env });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim();
  const last = out.split('\n').slice(-1)[0] || '';
  if (r.status !== 0) {
    console.log(out.split('\n').slice(-25).join('\n'));
    soft(`${name} failed (exit ${r.status})`);
    return out;
  }
  console.log(`ok    ${name}: ${last.slice(0, 160)}`);
  return out;
}

/* ------------------------------------------------------------ 0. sources */

if (project.merge) {
  const r = spawnSync(process.execPath, ['scripts/sync-sources.ts', '--check'], { cwd: WEB_APP, encoding: 'utf8', env: process.env });
  const last = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-1)[0] || '';
  console.log(`${r.status === 0 ? 'ok   ' : 'note '} sources: ${last.slice(0, 200)}`);
}

/* ------------------------------------------------------------ 1. tests */

step('slide marker tests', process.execPath, ['scripts/test-slide-markers.ts']);
// pin markers (section pins): the parser and stretches, and the rules FP1 to FP8; older copies of the app lack them
if (fs.existsSync(path.join(WEB_APP, 'scripts/test-pin-markers.ts'))) step('pin marker tests', process.execPath, ['scripts/test-pin-markers.ts']);
if (fs.existsSync(path.join(WEB_APP, 'scripts/pin-markers.check.ts'))) step('pin marker rule tests', process.execPath, ['scripts/pin-markers.check.ts']);
step('writing standard checker tests', process.execPath, ['scripts/explain-checks.check.ts']);
step('slide text cleaning tests', process.execPath, ['scripts/slide-text.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'scripts/intake-rules.check.ts'))) step('course plan rule tests', process.execPath, ['scripts/intake-rules.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'scripts/subject-icon.check.ts'))) step('subject icon tests', process.execPath, ['scripts/subject-icon.check.ts']);
step('jump settle tests', process.execPath, ['src/lib/jumpSettle.check.ts']);
step('side panel layout tests', process.execPath, ['src/lib/panel.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'src/lib/pinFit.check.ts'))) step('pin fit tests', process.execPath, ['src/lib/pinFit.check.ts']);
// the app's other pure self-checks (UX rounds 1 to 5); older copies of the app lack them
for (const [name, file] of [
  ['course parts tests', 'src/lib/courseCore.check.ts'],
  ['search normaliser tests', 'src/lib/searchNorm.check.ts'],
  ['recap answer echo tests', 'src/lib/recapEcho.check.ts'],
  ['widget memory tests', 'src/lib/widgetMemoryCore.check.ts'],
  ['section pin rule tests', 'src/lib/sectionPinsCore.check.ts'],
  ['single key matching tests', 'src/lib/keys.check.ts'],
  ['ask AI tests', 'src/lib/askCore.check.ts'],
  ['math text tests', 'src/lib/parserText.check.ts'],
  ['#try: address tests', 'src/lib/tryHash.check.ts'],
]) {
  if (fs.existsSync(path.join(WEB_APP, file))) step(name, process.execPath, [file]);
}
// the dark slide checks (lib/slideDark.ts, scripts/slide-dark.ts and the runtime pipeline)
if (fs.existsSync(path.join(WEB_APP, 'src/lib/slideDark.check.ts'))) step('dark slide transform tests', process.execPath, ['src/lib/slideDark.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'scripts/slide-dark.check.ts'))) step('dark slide plan tests', process.execPath, ['scripts/slide-dark.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'src/lib/slideTone.check.ts'))) step('slide colours setting tests', process.execPath, ['src/lib/slideTone.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'src/lib/slideDarkUrl.check.ts'))) step('dark slide cache tests', process.execPath, ['src/lib/slideDarkUrl.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'src/lib/slidePixels.check.ts'))) step('dark slide pixel tests', process.execPath, ['src/lib/slidePixels.check.ts']);
if (fs.existsSync(path.join(WEB_APP, 'src/lib/themes.check.ts'))) step('theme and slide colour list tests', process.execPath, ['src/lib/themes.check.ts']);
// graphs (ratings/graphs/SPEC.md 12.1): expressions, the spec test, scales, drawing, looks and the rules G1 to G17
for (const [name, file] of [
  ['graph expression tests', 'src/lib/graphExpr.check.ts'],
  ['graph spec tests', 'src/lib/graphSpec.check.ts'],
  ['graph scale tests', 'src/lib/graphScale.check.ts'],
  ['graph drawing tests', 'src/lib/graphDraw.check.ts'],
  ['graph colours tests', 'src/lib/graphLookCore.check.ts'],
  ['graph rule tests', 'scripts/graph-checks.check.ts'],
]) {
  if (fs.existsSync(path.join(WEB_APP, file))) step(name, process.execPath, [file]);
}
for (const p of ENV.packs) {
  if (p.dir && !ENV.selfChecks.some((c) => c.startsWith(p.dir + path.sep))) console.log(`note  widget pack ${p.spec} has no *.check.ts self-check`);
}
for (const c of ENV.selfChecks) step(`self-check ${relRoot(c)}`, process.execPath, [c]);

/* ------------------------------------------------------------ 2. content */

const CONTENT_STEP = 'check-content --strict --slides';
const contentOut = step(CONTENT_STEP, process.execPath, ['scripts/check-content.ts', '--strict', '--slides']);

// "No content yet": a freshly scaffolded project fails only on slide coverage
// (S3, slides mapped nowhere) and on the figure and question totals, and no
// part file has a "##" section yet. The dry run names that case, so the
// scaffold gate (SKILL.md step 2) is recognisable; a real publish still refuses.
// Errors that only say "not written yet": slide and notes page coverage (S3),
// totals, and from the course plan rules a scaffold stub (CP0), a topic no
// section claims yet (CP1) and a sheet problem with no question yet (CP3).
const EMPTY_ONLY = [
  /^slides [A-Z]{1,4}(?:0|[1-9]\d?): \d+ slide\(s\) mapped nowhere and not in notes\.json skip: .*\(S3\)$/,
  /^expected (at least )?\d+ (figures|questions), found \d+/,
  /^web-content\/part\d+\.md: unwritten scaffold stub .*\(CP0\)$/,
  /^topic \S+ .*: no section claims it yet; .*\(CP1\)$/,
  /^topic \S+ .*: waits for a decision in the course plan .*\(CP1\)$/,
  /^sheet \S+ .*: \d+ problem\(s\) have no question yet: .*\(CP3\)$/,
];
function noContentYet(): string[] | null {
  if (failures.length !== 1 || !failures[0].startsWith(`${CONTENT_STEP} failed`)) return null;
  const errs = contentOut.split('\n').filter((l) => l.startsWith('ERROR ')).map((l) => l.slice(6));
  if (!errs.length || !errs.every((e) => EMPTY_ONLY.some((re) => re.test(e)))) return null;
  const parts = fs.existsSync(ENV.content) ? fs.readdirSync(ENV.content).filter((f) => /^part\d+\.md$/.test(f)) : [];
  if (parts.some((f) => /^##\s/m.test(fs.readFileSync(path.join(ENV.content, f), 'utf8')))) return null;
  return errs;
}

/* ------------------------------------------------------------ 3. dashes */

const DASH = /[\u2013\u2014]/;
const BRIEF_DASH = /---|(^|[^<-])--([^>-]|$)/;
function walk(p: string, out: string[] = []): string[] {
  if (!fs.existsSync(p)) return out;
  const st = fs.statSync(p);
  if (st.isFile()) out.push(p);
  else if (st.isDirectory()) {
    for (const e of fs.readdirSync(p)) if (e !== 'node_modules' && !e.startsWith('.')) walk(path.join(p, e), out);
  }
  return out;
}
const TEXT = /\.(md|tex|tsx?|jsx?|css|html|json|svg)$/;
const scan = [
  ...new Set(
    [
      ENV.content,
      path.join(ENV.tex, 'parts'),
      path.join(WEB_APP, 'src'),
      path.join(WEB_APP, 'scripts'),
      path.join(WEB_APP, 'projects'),
      path.join(WEB_APP, 'project.config.ts'),
      path.join(WEB_APP, 'vite.config.js'),
      path.join(WEB_APP, 'index.html'),
      ENV.file,
      ...ENV.packs.map((p) => p.dir || p.entry),
      ...ENV.dashScan,
      path.join(ROOT, 'AGENTS.md'),
      path.join(ROOT, 'WRITING_BRIEF.md'),
      path.join(ROOT, 'PLAN.md'),
    ].flatMap((p) => walk(p)),
  ),
].filter((p) => TEXT.test(p));
const hits: string[] = [];
// "--" and "---" count in the part files outside code (fenced blocks and
// inline code spans), as in check-content.ts; em and en dashes count everywhere.
const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
for (const p of scan) {
  const partMd = p.startsWith(ENV.content + path.sep) && /[/\\]part\d+\.md$/.test(p);
  let fence = '';
  fs.readFileSync(p, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const fm = partMd ? RE_FENCE.exec(line) : null;
      const inCode = fence !== '' || !!fm;
      if (fence && line.trim().startsWith(fence)) fence = '';
      else if (!fence && fm) fence = fm[1].slice(0, 3);
      const prose = line.replace(/(`+)[\s\S]*?\1/g, '');
      if (DASH.test(line) || (partMd && !inCode && BRIEF_DASH.test(prose))) hits.push(`${relRoot(p)}:${i + 1}`);
    });
}
if (hits.length) {
  console.log(hits.slice(0, 30).join('\n'));
  soft(`dash scan: ${hits.length} line(s) with an em dash, en dash, --- or --`);
} else console.log(`ok    dash scan: ${scan.length} files, 0 hits`);

/* ------------------------------------------------------------ 4. build */

// --configLoader native: Vite imports vite.config.js directly and writes no
// temporary bundle into node_modules (which may be a shared symlink).
OUT_DIR = fs.mkdtempSync(path.join('/tmp', `${project.tmpPrefix}-build-publish-`));
process.on('exit', () => fs.rmSync(OUT_DIR, { recursive: true, force: true }));
step('vite build', path.join(WEB_APP, 'node_modules', '.bin', 'vite'), ['build', '--configLoader', 'native', '--outDir', OUT_DIR, '--emptyOutDir']);
if (!fs.existsSync(path.join(OUT_DIR, 'index.html'))) fail('the build wrote no index.html');
const built = fs.readdirSync(OUT_DIR).filter((f) => !f.startsWith('.'));
if (built.length !== 1 || built[0] !== 'index.html') fail(`the build must be one file, found: ${built.join(', ')}`);
const file = path.join(OUT_DIR, 'index.html');
const html = fs.readFileSync(file, 'utf8');
const bytes = fs.statSync(file).size;
if (bytes > MAX_BYTES) soft(`built file is ${(bytes / 1048576).toFixed(2)} MB, over ${MAX_MB.toFixed(1)} MB`);
const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
const esc = project.pageTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
if (title !== esc) fail(`page title "${title}" is not the configured "${project.pageTitle}"`);
if (/%(NOTES|OSN)_[A-Z]+%/.test(html)) fail('an index.html placeholder was not replaced');
// the subject's icon: the first icon link is the template's icon with this project's badge (vite.config.js projectHtml)
{
  const want = pageIconBase64(badgeIndexHtml(fs.readFileSync(path.join(WEB_APP, 'index.html'), 'utf8'), BADGE));
  if (want && pageIconBase64(html) !== want) fail(`the page icon is not the default icon with the badge "${BADGE}" (vite.config.js projectHtml, scripts/subject-icon.ts)`);
}
if (!html.includes(`'${project.storagePrefix}:v1'`)) fail(`the theme bootstrap does not read ${project.storagePrefix}:v1`);
// Storage keys and channel names the app writes: "<prefix>:v1", ":scroll",
// ":sol", ":pins", ":panel", ":figdark", ":study...", ":slidelink...",
// ":scroll-lec" and "<prefix>-slides".
const KEY_TAIL = String.raw`(?::(?:v1|scroll|sol|pins|panel|figdark|study|slidelink|scroll-lec)\b|-slides\b)`;
const found = [...new Set([...html.matchAll(new RegExp(String.raw`["'\x60]([a-z][a-z0-9_-]*?)${KEY_TAIL}`, 'g'))].map((m) => m[1]))];
const foreign = found.filter((p) => p !== project.storagePrefix);
if (foreign.length) fail(`storage keys outside the prefix ${project.storagePrefix}: ${foreign.join(', ')}`);
// Ask AI: the one site wide key (no subject owns it; src/lib/askCore.ts SITE_PREFS_KEY), and no other "study-notes:" key
if (fs.existsSync(path.join(WEB_APP, 'src/lib/askCore.ts'))) {
  const site = [...new Set([...html.matchAll(/["'\x60](study-notes:[^"'\x60]*)["'\x60]/g)].map((m) => m[1]))];
  if (!site.includes('study-notes:site-prefs')) fail('the built file does not hold the Ask AI settings key study-notes:site-prefs');
  const other = site.filter((k) => k !== 'study-notes:site-prefs');
  if (other.length) fail(`the built file holds site wide keys besides study-notes:site-prefs: ${other.join(', ')}`);
}
if (/<script[^>]+\bsrc=["']?https?:|<link[^>]+\bhref=["']?https?:|@import\s+url\(["']?https?:/i.test(html)) {
  fail('the built file loads an external script or stylesheet');
}
// No local path may reach the page (a source PDF path once did): the home
// folder, the project folder and the folder of every deck and source PDF.
const localDirs = new Set([os.homedir(), ENV.root, ENV.configDir, ENV.decks]);
for (const l of project.lectures) localDirs.add(path.dirname(path.resolve(ENV.decks, l.deck.pdf)));
for (const x of project.sources || []) localDirs.add(path.dirname(path.resolve(ENV.decks, x.pdf)));
const leaked = [...localDirs].filter((d) => d.length > 4 && html.includes(d));
if (leaked.length) fail(`the built file contains local path(s): ${leaked.join(', ')}; drop them from the page config (scripts/project-env.ts appConfig)`);
// graphs (ratings/graphs/SPEC.md 9.1 and 9.4): a page whose parts have a :::graph carries the
// renderer (its marker string), and a page without one carries none of it (vite.config.js notesGraphs)
if (fs.existsSync(path.join(WEB_APP, 'src/components/GraphStub.tsx'))) {
  const RE_GRAPH = /^\s{0,3}:::+\s*(?:graph|chart|plot)\b/im;
  const wantGraphs = project.parts.some((p) => {
    const f = path.join(ENV.content, `${p.file}.md`);
    return fs.existsSync(f) && RE_GRAPH.test(fs.readFileSync(f, 'utf8'));
  });
  const hasRenderer = html.includes('notes-graphs-1');
  if (wantGraphs && !hasRenderer) fail('the part files have a :::graph but the built file has no graph renderer (vite.config.js notesGraphs)');
  if (!wantGraphs && hasRenderer) fail('the built file carries the graph renderer, but no part file has a :::graph');
  console.log(`ok    graphs: ${wantGraphs ? 'the renderer is in the page' : 'none in the parts, and no renderer in the page'}`);
}
console.log(`ok    built file: ${(bytes / 1048576).toFixed(2)} MB of ${MAX_MB.toFixed(1)} MB, title "${project.pageTitle}", icon badge ${BADGE}, storage prefix ${project.storagePrefix} (prefixes found: ${found.join(', ') || 'none'})`);
const builtHash = sha256(file);
console.log(`build ${file} sha256 ${builtHash} ${bytes} bytes`);
// finding H6 of review 2: the release build must be the QA build, checked before anything is replaced
if (EXPECT && EXPECT !== builtHash) {
  const msg = `this build has sha256 ${builtHash}, the QA build had ${EXPECT}: the sources changed after QA (or QA tested another build); nothing was published. Repeat SKILL.md step 8 on this build`;
  if (DRY) soft(msg);
  else fail(msg);
} else if (EXPECT) console.log(`ok    build sha256 equals the expected QA build ${EXPECT}`);
if (CI_OUT) {
  const qaFile = path.join(ROOT, 'qa.sha256');
  const qa = fs.existsSync(qaFile) ? (/\b[0-9a-f]{64}\b/.exec(fs.readFileSync(qaFile, 'utf8').toLowerCase())?.[0] ?? '') : '';
  if (!fs.existsSync(qaFile)) console.log('note  no qa.sha256 in the project: this build was not compared with a browser QA hash');
  else if (!qa) console.log(`WARN  ${relRoot(qaFile)} holds no 64 hex sha256`);
  else if (qa === builtHash) console.log(`ok    build sha256 equals qa.sha256 (the build browser QA passed)`);
  else console.log(`WARN  build sha256 ${builtHash} differs from qa.sha256 ${qa}: the sources changed after browser QA, so this page was not browser tested`);
}

// --serve-copy: the exact built file, alone in its folder, for browser QA.
function serveCopy(): void {
  if (!SERVE_DIR) return;
  if (failures.length) {
    console.log(`note  --serve-copy skipped: ${failures.length} step(s) failed, so this build is not a candidate`);
    return;
  }
  fs.mkdirSync(SERVE_DIR, { recursive: true });
  const dest = path.join(SERVE_DIR, project.output.html);
  fs.copyFileSync(file, dest);
  const h = sha256(dest);
  if (h !== builtHash) fail(`serve copy ${dest} has sha256 ${h}, the build has ${builtHash}`);
  console.log(`serve copy ${dest} sha256 ${h}`);
  console.log(`note  serve it with: python3 -I -m http.server <port> --bind 127.0.0.1 --directory ${SERVE_DIR}  (open /${project.output.html})`);
}

/* ------------------------------------------------------------ copy */

function siblingHashes(): Map<string, string> {
  const m = new Map<string, string>();
  if (!fs.existsSync(OUTPUT_DIR)) return m;
  for (const f of fs.readdirSync(OUTPUT_DIR).filter((n) => /\.html$/i.test(n) && n !== project.output.html).sort()) {
    m.set(f, createHash('sha256').update(fs.readFileSync(path.join(OUTPUT_DIR, f))).digest('hex'));
  }
  return m;
}

if (DRY) {
  const empty = noContentYet();
  if (empty) {
    console.log(
      `dry run: no content yet. Every step passed except ${CONTENT_STEP}, whose only errors are coverage (S3), totals and parts, topics or sheet problems not written yet (CP0, CP1, CP3) of a project with no "##" section written:\n  - ${empty.join('\n  - ')}\n` +
        'This is the expected result for a new scaffold (SKILL.md step 2 gate). A real publish would refuse until the parts are written.',
    );
    process.exitCode = 1;
  } else if (failures.length) {
    console.log(`dry run: ${failures.length} step(s) failed, a real publish would refuse:\n  - ${failures.join('\n  - ')}`);
    process.exitCode = 1;
  } else console.log(`dry run: every check passed; would copy ${file} to ${target}`);
  serveCopy();
} else {
  const before = siblingHashes();
  fs.copyFileSync(file, target);
  const after = siblingHashes();
  const changed = [...new Set([...before.keys(), ...after.keys()])].filter((f) => before.get(f) !== after.get(f));
  if (changed.length) fail(`other HTML files in ${OUTPUT_DIR} changed during the copy: ${changed.join(', ')}`);
  const publishedHash = sha256(target);
  if (publishedHash !== builtHash) fail(`the copy ${target} has sha256 ${publishedHash}, the build has ${builtHash}`);
  console.log(`published ${target} sha256 ${publishedHash} (${(bytes / 1048576).toFixed(2)} MB)`);
  serveCopy();
  for (const [f, h] of before) console.log(`unchanged ${f} sha256 ${h}`);
}
