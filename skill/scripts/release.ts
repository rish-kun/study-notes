// release.ts: publish the committed skill as the newest GitHub release (plain node, runs .ts directly).
//
// What the Constraints of SKILL.md ask after every change to the skill, in one command, for a repo
// whose setup.json has "skillRelease": true:
//   1. refuses when skill/ has uncommitted changes (commit and push them first)
//   2. picks the tag: skill-<today> or skill-<today>-<N> after the releases already made today
//   3. writes skill/version.json { version: <tag>, date, upstream } and commits and pushes it,
//      so the zip knows its own version (update-check.ts compares it with the latest release)
//   4. zips HEAD:skill as study-notes-site/ and creates the release, marked latest
//   5. checks that the API now names it the latest release
//
// Usage: node <skill>/scripts/release.ts --notes "<what changed>" [--dry-run]
// Needs git and gh (logged in, with push access). Never forces anything.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compareTags, readVersion } from './update-check.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..');
const REPO = path.resolve(SKILL, '..');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The next tag for `today` given the tags that exist. */
export function nextTag(today: string, tags: string[]): string {
  const same = tags.filter((t) => t === `skill-${today}` || t.startsWith(`skill-${today}-`));
  if (!same.length) return `skill-${today}`;
  const n = Math.max(...same.map((t) => (t === `skill-${today}` ? 1 : Number(t.slice(`skill-${today}-`.length)) || 1)));
  return `skill-${today}-${n + 1}`;
}

function run(cmd: string, args: string[], what: string): string {
  const r = spawnSync(cmd, args, { encoding: 'utf8', cwd: REPO });
  if (r.status !== 0) {
    console.error(`release.ts: ${what} failed: ${(r.stderr || r.stdout || r.error?.message || '').trim()}`);
    process.exit(1);
  }
  return r.stdout;
}

function main() {
  const argv = process.argv.slice(2);
  const at = argv.indexOf('--notes');
  const notes = at >= 0 ? argv[at + 1] : '';
  const dry = argv.includes('--dry-run');
  if (!notes || /[\u2013\u2014]/.test(notes)) {
    console.error('usage: release.ts --notes "<what changed>" [--dry-run]   (no em or en dash in the notes)');
    process.exit(2);
  }
  let setup: { github?: string | null; skillRelease?: boolean } = {};
  try {
    setup = JSON.parse(fs.readFileSync(path.join(REPO, 'setup.json'), 'utf8'));
  } catch {
    console.error(`release.ts: ${path.join(REPO, 'setup.json')} is missing; run the skill's Setup first`);
    process.exit(2);
  }
  if (!setup.github || !setup.skillRelease) {
    console.error('release.ts: setup.json has no "github" or "skillRelease" is not true; this computer does not release the skill');
    process.exit(2);
  }
  const dirty = run('git', ['status', '--porcelain', '--', 'skill'], 'git status').trim();
  if (dirty) {
    console.error(`release.ts: skill/ has uncommitted changes; commit and push them first:\n${dirty}`);
    process.exit(1);
  }
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tags = run('gh', ['api', '--paginate', `repos/${setup.github}/releases?per_page=100`, '--jq', '.[].tag_name'], 'gh api releases').split('\n').filter(Boolean);
  const tag = nextTag(today, tags);
  const latestKnown = [...tags].sort(compareTags).pop();
  if (latestKnown && compareTags(tag, latestKnown) <= 0) {
    console.error(`release.ts: the new tag ${tag} would not be newer than ${latestKnown}; check the computer's date`);
    process.exit(1);
  }
  const n = tag === `skill-${today}` ? '' : ` (${tag.slice(`skill-${today}-`.length)})`;
  const title = `Study notes skill, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}${n}`;
  console.log(`tag ${tag}, title "${title}"`);
  if (dry) return;
  const upstream = readVersion()?.upstream || setup.github;
  fs.writeFileSync(path.join(SKILL, 'version.json'), `${JSON.stringify({ version: tag, date: today, upstream }, null, 2)}\n`);
  run('git', ['add', 'skill/version.json'], 'git add');
  run('git', ['commit', '-q', '-m', `skill: version ${tag} [skip ci]`], 'git commit');
  run('git', ['push', '-q'], 'git push');
  // a private folder (mode 0700), so nothing else on the computer can swap the zip before upload
  const zip = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'study-notes-release-')), 'study-notes-skill.zip');
  run('git', ['archive', '--format=zip', '--prefix=study-notes-site/', '-o', zip, 'HEAD:skill'], 'git archive');
  run('gh', ['release', 'create', tag, zip, '-R', setup.github, '--target', 'main', '--latest', '--title', title, '--notes', notes], 'gh release create');
  const latest = run('gh', ['api', `repos/${setup.github}/releases/latest`, '--jq', '.tag_name'], 'gh api latest').trim();
  console.log(latest === tag ? `released ${tag} (latest); https://github.com/${setup.github}/releases/tag/${tag}` : `WARN  the latest release is ${latest}, not ${tag}`);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) main();
