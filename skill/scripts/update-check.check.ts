// Self-check of update-check.ts and release.ts's tag choice (plain node, no network). Exit 1 on any failure.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compareTags, readVersion, statusOf } from './update-check.ts';
import { nextTag } from './release.ts';

let pass = 0;
let fail = 0;
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL  ${name}${info ? `\n      ${info}` : ''}`);
  }
};

ok('same tag', compareTags('skill-2026-12-09-3', 'skill-2026-12-09-3') === 0);
ok('the first of a day is 1', compareTags('skill-2026-12-09', 'skill-2026-12-09-2') < 0 && compareTags('skill-2026-12-09-2', 'skill-2026-12-09') > 0);
ok('numbers compare as numbers', compareTags('skill-2026-12-09-9', 'skill-2026-12-09-10') < 0);
ok('dates first', compareTags('skill-2026-12-09-12', 'skill-2026-12-10') < 0);
ok('an unknown tag sorts first', compareTags('v1.0', 'skill-2026-01-01') < 0);
ok('status up to date', statusOf('skill-2026-12-09-8', 'skill-2026-12-09-8') === 'up to date');
ok('status update available', statusOf('skill-2026-12-09-8', 'skill-2026-12-10') === 'update available');
ok('status ahead', statusOf('skill-2026-12-11', 'skill-2026-12-10-4') === 'ahead of the latest release');

ok('next tag, first of the day', nextTag('2026-12-10', ['skill-2026-12-09', 'skill-2026-12-09-2']) === 'skill-2026-12-10');
ok('next tag, second of the day', nextTag('2026-12-09', ['skill-2026-12-09']) === 'skill-2026-12-09-2');
ok('next tag, after -8', nextTag('2026-12-09', ['skill-2026-12-09', 'skill-2026-12-09-2', 'skill-2026-12-09-8', 'skill-2026-12-08-5']) === 'skill-2026-12-09-9');
ok('next tag sorts after every tag', compareTags(nextTag('2026-12-09', ['skill-2026-12-09-8']), 'skill-2026-12-09-8') > 0);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'update-check-'));
ok('no version.json reads as null', readVersion(dir) === null);
fs.writeFileSync(path.join(dir, 'version.json'), JSON.stringify({ version: 'skill-2026-12-09-8', date: '2026-12-09', upstream: 'someone/notes' }));
ok('version.json is read', readVersion(dir)?.upstream === 'someone/notes' && readVersion(dir)?.version === 'skill-2026-12-09-8');
fs.writeFileSync(path.join(dir, 'version.json'), '{ broken');
ok('a broken version.json reads as null', readVersion(dir) === null);
fs.rmSync(dir, { recursive: true, force: true });

const real = readVersion();
ok('the skill carries a version.json naming its upstream', !!real && /^skill-\d{4}-\d{2}-\d{2}(-\d+)?$/.test(real.version) && /^[\w.-]+\/[\w.-]+$/.test(real.upstream), JSON.stringify(real));

console.log(`update-check.check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
