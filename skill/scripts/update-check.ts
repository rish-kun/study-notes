// update-check.ts: is this copy of the skill the latest release? (plain node, runs .ts directly)
//
// The skill's version lives in skill/version.json ({ version, date, upstream }), written by
// release.ts on every release. This script compares it with the latest release of the upstream
// repository on GitHub (public API, no login) and says one of:
//   up to date                     this copy is the latest release
//   update available               a newer release exists (exit 1)
//   ahead of the latest release    this copy is newer (the maintainer's working copy)
//   could not check                no network, rate limit, no version.json (exit 3)
//
// Usage:
//   node <skill>/scripts/update-check.ts                 check now
//   node <skill>/scripts/update-check.ts --max-age 24    reuse a check younger than 24 hours and
//                                                        print one line unless an update is available
//                                                        (what agents run at the start of a task)
//   node <skill>/scripts/update-check.ts --download      also fetch the latest zip into /tmp,
//                                                        list what would change and print the
//                                                        command that applies it (never applies it)
// The last answer is kept in ~/.cache/study-notes-skill/update-check.json. Nothing is installed,
// and nothing but the GitHub API and the release zip is fetched.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SKILL = path.resolve(HERE, '..');
const CACHE = path.join(os.homedir(), '.cache', 'study-notes-skill', 'update-check.json');
const ZIP = 'study-notes-skill.zip';

export interface Version {
  version: string; // the release tag, skill-YYYY-MM-DD or skill-YYYY-MM-DD-N
  date: string;
  upstream: string; // owner/name of the repository whose releases carry the skill
}

/** Order of two release tags: negative when a is older than b. Unknown forms sort first. */
export function compareTags(a: string, b: string): number {
  const key = (t: string) => {
    const m = /^skill-(\d{4}-\d{2}-\d{2})(?:-(\d+))?$/.exec(t);
    return m ? [m[1], m[2] ? Number(m[2]) : 1] as const : (['0000-00-00', 0] as const);
  };
  const [da, na] = key(a);
  const [db, nb] = key(b);
  return da === db ? na - nb : da < db ? -1 : 1;
}

export type Status = 'up to date' | 'update available' | 'ahead of the latest release';
export const statusOf = (local: string, latest: string): Status => {
  const c = compareTags(local, latest);
  return c === 0 ? 'up to date' : c < 0 ? 'update available' : 'ahead of the latest release';
};

export function readVersion(skill = SKILL): Version | null {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(skill, 'version.json'), 'utf8')) as Version;
    return v && typeof v.version === 'string' && typeof v.upstream === 'string' ? v : null;
  } catch {
    return null;
  }
}

interface Latest {
  tag: string;
  date: string;
  url: string;
  zip: string;
  checkedAt: number;
  upstream: string;
}

async function fetchLatest(upstream: string): Promise<Latest> {
  const r = await fetch(`https://api.github.com/repos/${upstream}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'study-notes-skill-update-check' },
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`GitHub answered ${r.status}${r.status === 403 ? ' (rate limit: try again in an hour)' : ''}`);
  const j = (await r.json()) as { tag_name: string; published_at: string; html_url: string; assets: { name: string; browser_download_url: string }[] };
  const zip = j.assets.find((a) => a.name === ZIP)?.browser_download_url || `https://github.com/${upstream}/releases/latest/download/${ZIP}`;
  return { tag: j.tag_name, date: (j.published_at || '').slice(0, 10), url: j.html_url, zip, checkedAt: Date.now(), upstream };
}

/** Files under a folder (relative paths), node_modules left out, with a hash of each. */
function tree(dir: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === '.DS_Store') continue;
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.isFile()) out.set(path.relative(dir, f), createHash('sha256').update(fs.readFileSync(f)).digest('hex'));
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return out;
}

async function download(latest: Latest, skill: string) {
  // a private folder (mode 0700): the files the update would copy in cannot be swapped by anyone else
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `study-notes-${latest.tag}-`));
  const r = await fetch(latest.zip, { headers: { 'User-Agent': 'study-notes-skill-update-check' }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`download answered ${r.status}`);
  const zip = path.join(dir, ZIP);
  fs.writeFileSync(zip, Buffer.from(await r.arrayBuffer()));
  const u = spawnSync('unzip', ['-q', zip, '-d', dir], { encoding: 'utf8' });
  if (u.status !== 0) throw new Error(`unzip failed: ${u.stderr.trim()}`);
  const fresh = path.join(dir, 'study-notes-site');
  const a = tree(skill);
  const b = tree(fresh);
  const added = [...b.keys()].filter((f) => !a.has(f));
  const removed = [...a.keys()].filter((f) => !b.has(f));
  const changed = [...b.keys()].filter((f) => a.has(f) && a.get(f) !== b.get(f));
  console.log(`downloaded ${latest.tag} to ${fresh}`);
  const list = (label: string, fs_: string[]) => {
    console.log(`${label}: ${fs_.length}`);
    for (const f of fs_.slice(0, 40)) console.log(`  ${f}`);
    if (fs_.length > 40) console.log(`  ... and ${fs_.length - 40} more`);
  };
  list('changed', changed);
  list('new', added);
  list('only in this copy (removed upstream, or local additions)', removed);
  const git = spawnSync('git', ['-C', skill, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' });
  if (git.status === 0) console.log(`this skill is inside the git repository ${git.stdout.trim()}: if that repository is the upstream (${latest.upstream}), update with git pull instead.`);
  console.log(`to apply, after the user agrees (keeps the installed node_modules):\n  rsync -a --delete --exclude node_modules ${JSON.stringify(fresh + '/')} ${JSON.stringify(skill + '/')}`);
}

async function main() {
  const argv = process.argv.slice(2);
  const maxAgeAt = argv.indexOf('--max-age');
  const maxAgeH = maxAgeAt >= 0 ? Number(argv[maxAgeAt + 1]) : 0;
  const wantDownload = argv.includes('--download');
  const v = readVersion();
  if (!v) {
    console.log(`could not check: ${path.join(SKILL, 'version.json')} is missing or unreadable (a copy from before versions existed: get the latest release)`);
    process.exit(3);
  }
  let latest: Latest | null = null;
  let cached = false;
  if (maxAgeH > 0 && !wantDownload) {
    try {
      const c = JSON.parse(fs.readFileSync(CACHE, 'utf8')) as Latest;
      if (c.upstream === v.upstream && Date.now() - c.checkedAt < maxAgeH * 3600e3) {
        latest = c;
        cached = true;
      }
    } catch {}
  }
  if (!latest) {
    try {
      latest = await fetchLatest(v.upstream);
      fs.mkdirSync(path.dirname(CACHE), { recursive: true });
      fs.writeFileSync(CACHE, JSON.stringify(latest, null, 2));
    } catch (e) {
      console.log(`skill version: ${v.version} (${v.date})`);
      console.log(`could not check: ${(e as Error).message}`);
      process.exit(3);
    }
  }
  const st = statusOf(v.version, latest.tag);
  // --max-age is the start-of-task check: one line unless there is something to do
  if (maxAgeH > 0 && st !== 'update available') {
    console.log(`skill ${st}: ${v.version}${st === 'up to date' ? '' : ` (latest release ${latest.tag})`}`);
    process.exit(0);
  }
  console.log(`skill version: ${v.version} (${v.date})`);
  console.log(`latest release: ${latest.tag} (${latest.date}) ${latest.url}${cached ? ' [checked within the last ' + maxAgeH + ' h]' : ''}`);
  console.log(st);
  if (st === 'update available' && !wantDownload) console.log('next: run update-check.ts --download to see what changed, then ask the user before applying it');
  if (wantDownload) {
    if (st !== 'update available') console.log('nothing to download');
    else
      try {
        await download(latest, SKILL);
      } catch (e) {
        console.log(`could not download: ${(e as Error).message}`);
        process.exit(3);
      }
  }
  process.exit(st === 'update available' ? 1 : 0);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) main();
