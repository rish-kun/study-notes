// site-build.ts: build subjects from their committed sources and put them on the site.
// The "Build site" GitHub workflow (.github/workflows/build-site.yml) runs it; it
// also runs on a machine with NOTES_CI=1, to test the workflow's steps.
//
//   node skill/scripts/site-build.ts --changed <base commit>   subjects whose files changed since <base>
//                                                             (every subject when the template or this
//                                                             workflow changed, or <base> is unknown)
//   node skill/scripts/site-build.ts --subject <folder>        one subject (subjects/<folder>)
//   node skill/scripts/site-build.ts --all                     every subject with a notes.config.ts
//   node skill/scripts/site-build.ts --none                    build nothing; only site.ts check
//   [--repo <dir>] [--out <dir>, default /tmp/site-build]
//
// For each subject: link web-app/node_modules to the repo's install when it is
// missing, run `publish.ts --ci-out` (every check of a real publish: self-checks,
// check-content --strict --slides, the dash scan, the built file checks, and a
// WARN when the build differs from the subject's qa.sha256; deck PDFs and LaTeX
// are not needed), then site.ts add with the slug, title and subtitle of the
// subject's site.json and the printed sha256.
// Then site.ts check. Exit 1 when any subject failed. Never runs git.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { addSubject, checkSite, defaultRepo } from './site.ts';

const argv = process.argv.slice(2);
const flag = (n: string) => {
  const i = argv.indexOf(n);
  return i === -1 ? undefined : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : '';
};
const repo = flag('--repo') ? path.resolve(flag('--repo')!) : defaultRepo();
if (!repo) {
  console.error('site-build: no site repo found; pass --repo <dir>');
  process.exit(2);
}
const OUT = path.resolve(flag('--out') || '/tmp/site-build');
const SUBJECTS = path.join(repo, 'subjects');
const INSTALL = path.join(repo, 'skill', 'template', 'web-app', 'node_modules');

const all = () =>
  fs.existsSync(SUBJECTS)
    ? fs
        .readdirSync(SUBJECTS, { withFileTypes: true })
        .filter((e) => e.isDirectory() && fs.existsSync(path.join(SUBJECTS, e.name, 'notes.config.ts')))
        .map((e) => e.name)
        .sort()
    : [];

function changedSince(base: string): string[] {
  if (!base || /^0+$/.test(base)) {
    console.log('note  no base commit: every subject is built');
    return all();
  }
  const r = spawnSync('git', ['-C', repo!, 'diff', '--name-only', base, 'HEAD'], { encoding: 'utf8' });
  if (r.status !== 0) {
    console.log(`note  git diff ${base} failed (${(r.stderr || '').trim().split('\n')[0]}): every subject is built`);
    return all();
  }
  const files = r.stdout.split('\n').filter(Boolean);
  if (files.some((f) => f.startsWith('skill/template/') || f === '.github/workflows/build-site.yml')) {
    console.log('note  the template or the workflow changed: every subject is built');
    return all();
  }
  const touched = new Set(files.filter((f) => f.startsWith('subjects/')).map((f) => f.split('/')[1]));
  return all().filter((s) => touched.has(s));
}

let list: string[];
if (argv.includes('--none')) list = [];
else if (argv.includes('--all')) list = all();
else if (flag('--subject') !== undefined) {
  const s = flag('--subject')!;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s) || !fs.existsSync(path.join(SUBJECTS, s, 'notes.config.ts'))) {
    console.error(`site-build: no subject "${s}" (subjects/${s}/notes.config.ts); subjects with sources: ${all().join(', ') || 'none'}`);
    process.exit(1);
  }
  list = [s];
} else if (flag('--changed') !== undefined) list = changedSince(flag('--changed')!);
else {
  console.error('usage: site-build.ts --changed <base> | --subject <folder> | --all | --none   [--repo <dir>] [--out <dir>]');
  process.exit(2);
}

console.log(`site-build: ${list.length ? list.join(', ') : 'no subject to build'}`);
const built: string[] = [];
const failed: string[] = [];
for (const s of list) {
  const dir = path.join(SUBJECTS, s);
  console.log(`\n=== subjects/${s}`);
  const siteFile = path.join(dir, 'site.json');
  if (!fs.existsSync(siteFile)) {
    console.log(`ERROR subjects/${s}/site.json is missing ({ "slug", "title", "subtitle" }; new-project.ts writes it)`);
    failed.push(s);
    continue;
  }
  const site = JSON.parse(fs.readFileSync(siteFile, 'utf8')) as { slug: string; title: string; subtitle?: string };
  const nm = path.join(dir, 'web-app', 'node_modules');
  let linked = false;
  try {
    fs.lstatSync(nm);
    linked = fs.existsSync(path.join(nm, '.bin', 'vite'));
  } catch {
    /* missing */
  }
  if (!linked) {
    fs.rmSync(nm, { force: true, recursive: false });
    fs.symlinkSync(INSTALL, nm);
    console.log(`note  web-app/node_modules -> ${INSTALL}`);
  }
  const out = path.join(OUT, site.slug);
  fs.rmSync(out, { recursive: true, force: true });
  const env = { ...process.env };
  delete env.NOTES_PROJECT_FILE;
  delete env.NOTES_PROJECT;
  delete env.OSNOTES_PROJECT;
  delete env.NOTES_CONTENT;
  delete env.OSNOTES_CONTENT;
  const r = spawnSync(process.execPath, ['web-app/scripts/publish.ts', '--ci-out', out], { cwd: dir, encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 });
  process.stdout.write(r.stdout || '');
  process.stdout.write(r.stderr || '');
  const m = /^published (.+) sha256 ([0-9a-f]{64})/m.exec(r.stdout || '');
  if (r.status !== 0 || !m) {
    console.log(`ERROR subjects/${s}: publish.ts --ci-out refused or failed (exit ${r.status}); nothing of it goes on the site`);
    failed.push(s);
    continue;
  }
  const a = addSubject(repo, site.slug, m[1], { title: site.title, subtitle: site.subtitle, expect: m[2] });
  for (const n of a.notes) console.log(`ok    ${n}`);
  for (const w of a.warnings) console.log(`WARN  ${w}`);
  for (const e of a.errors) console.log(`ERROR ${e}`);
  if (a.errors.length) failed.push(s);
  else built.push(site.slug);
}

const c = checkSite(repo);
for (const n of c.notes) console.log(`ok    ${n}`);
for (const w of c.warnings) console.log(`WARN  ${w}`);
for (const e of c.errors) console.log(`ERROR ${e}`);
const line = `site-build: built ${built.join(', ') || 'nothing'}${failed.length ? `; FAILED ${failed.join(', ')}` : ''}; site check ${c.errors.length ? `${c.errors.length} error(s)` : 'passed'}`;
console.log(`\n${line}`);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'built.txt'), built.join(' '));
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `built=${built.join(' ')}\n`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
process.exit(failed.length || c.errors.length ? 1 : 0);
