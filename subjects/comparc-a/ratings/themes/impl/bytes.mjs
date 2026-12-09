// Dark and Night are byte for byte what they were before the themes change:
// real slides through the transform of git HEAD (the file before this change)
// and through the working copy, for both shipped palettes, both passes (M2,
// the page's pass, and M, its noisy canvas fallback) and three plans (the
// slide's own from dark.json, the whole slide folded, the whole slide kept).
// Then the two new palettes run on the same slides (no golden: only that they
// run and differ from Dark).
//
//   node ratings/themes/impl/bytes.mjs > ratings/themes/impl/bytes.txt
//
// Reads slides through ratings/pdf-dark/refine/lib.mjs (dwebp); writes only
// a copy of the HEAD file under /tmp. Exits 1 on any difference.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(HERE, '../../../../..');
const REL = 'subjects/comparc-a/web-app/src/lib/slideDark.ts';
const OLD = '/tmp/comparcanotes-themes-bytes/slideDark.head.ts';
fs.mkdirSync(path.dirname(OLD), { recursive: true });
fs.writeFileSync(OLD, execFileSync('git', ['-C', REPO, 'show', `HEAD:${REL}`]));
const A = await import(OLD);
const B = await import(path.join(REPO, REL));
const L = await import('../../pdf-dark/refine/lib.mjs');

const sha = (a) => crypto.createHash('sha256').update(a).digest('hex').slice(0, 16);
const KEYS = (process.env.KEYS || 'L12-8,L1-6,L14-12,L7-9,L16-17,L1-4,L18-38,L7-25,L4-10,L13-20').split(',');
console.log(`before: git HEAD ${REL}; after: the working copy\n`);
let runs = 0;
let diff = 0;
for (const key of KEYS) {
  const s = L.loadSlide(key);
  const plans = [['own', s.plan], ['fold', undefined], ['keep', 'keep']];
  const line = [];
  for (const pal of ['dark', 'night']) {
    for (const [pass, get] of [['M2', 'getDarkener'], ['M', 'getDarkenerM']]) {
      for (const [pn, plan] of plans) {
        if (pn === 'own' && plan === undefined) continue; // no plan: the same as fold
        const a = new Uint8ClampedArray(s.rgba.length);
        const b = new Uint8ClampedArray(s.rgba.length);
        A[get](pal)(s.rgba, a, s.w, s.h, plan);
        B[get](pal)(s.rgba, b, s.w, s.h, plan);
        runs++;
        const same = Buffer.compare(Buffer.from(a.buffer), Buffer.from(b.buffer)) === 0;
        if (!same) diff++;
        line.push(`${pal} ${pass} ${pn} ${sha(b)}${same ? '' : ' DIFFERS ' + sha(a)}`);
      }
    }
  }
  const kinds = s.plan && s.plan !== 'keep' ? Object.entries(s.plan).map(([k, v]) => `${v.length} ${k}`).join(' ') || 'none' : s.plan ?? 'none';
  console.log(`${key} ${s.w}x${s.h}, dark.json plan ${kinds} (sha256 prefix of the output, after):\n  ${line.join('\n  ')}`);
}
console.log(`\nDark and Night: ${runs} runs, ${diff} differ`);

// the new palettes on the same slides
let fresh = 0;
for (const key of KEYS) {
  const s = L.loadSlide(key);
  const dark = new Uint8ClampedArray(s.rgba.length);
  B.getDarkener('dark')(s.rgba, dark, s.w, s.h, s.plan);
  for (const pal of ['dusk', 'contrast']) {
    const o = new Uint8ClampedArray(s.rgba.length);
    B.getDarkener(pal)(s.rgba, o, s.w, s.h, s.plan);
    if (Buffer.compare(Buffer.from(o.buffer), Buffer.from(dark.buffer)) !== 0) fresh++;
  }
}
console.log(`Dusk and Contrast: ${KEYS.length * 2} runs, ${fresh} differ from Dark (expected: all)`);
if (diff || fresh !== KEYS.length * 2) process.exit(1);
