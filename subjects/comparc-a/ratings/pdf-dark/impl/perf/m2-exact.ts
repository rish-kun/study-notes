// The M2 port against its reference (ratings/pdf-dark/impl/M2-PORT.md). Not a
// check. Every slide of a part, decoded with dwebp, through the port
// (slideDark.ts getDarkener, in steps of ROWS rows when ROWS is set) and the
// reference (refine/m2.mjs createDarkener2), both palettes, full size and the
// 384 px thumbnail, and in place for Dark at full size: a byte comparison.
// From the subject folder (comparc-a or comparc-b):
//
//   node ../comparc-a/ratings/pdf-dark/impl/perf/m2-exact.ts web-app
//   ROWS=90 node ../comparc-a/ratings/pdf-dark/impl/perf/m2-exact.ts web-app
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const WEB = path.resolve(process.argv[2] ?? 'web-app');
const DIR = path.join(WEB, '../web-content/slides');
const SD = await import(path.join(WEB, 'src/lib/slideDark.ts'));
const PX = await import(path.join(WEB, 'src/lib/slidePixels.ts'));
const REF = await import(new URL('../../refine/m2.mjs', import.meta.url).href);
const plans = JSON.parse(fs.readFileSync(DIR + '/dark.json', 'utf8')).slides;
const keys = fs.readdirSync(DIR).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))
  .sort((a, b) => +a.split('-')[0].slice(1) - +b.split('-')[0].slice(1) || +a.split('-')[1] - +b.split('-')[1]);
const sha = (a: Uint8ClampedArray) => crypto.createHash('sha256').update(a).digest('hex');
const pals = ['dark', 'night'] as const;
// warm the rims so timings are the pass
for (const p of pals) { while (!SD.prepareRim(p, 4000)); }
const port = { dark: SD.getDarkener('dark'), night: SD.getDarkener('night') };
const ref = { dark: REF.createDarkener2('dark'), night: REF.createDarkener2('night') };
let diffs = 0, compared = 0;
const T: Record<string, number[]> = {};
const add = (k: string, v: number) => (T[k] ??= []).push(v);
const now = () => performance.now();
for (const key of keys) {
  const buf = execFileSync('dwebp', ['-quiet', `${DIR}/${key}.webp`, '-ppm', '-o', '-'], { maxBuffer: 1 << 28 });
  let q = 0, nl = 0; while (nl < 3) if (buf[q++] === 10) nl++;
  const [, W, H] = buf.toString('latin1', 0, q).split(/\s+/).map(Number);
  const n = W * H, plan = plans[key];
  const src = new Uint8ClampedArray(n * 4);
  for (let p = 0; p < n; p++) { src[p * 4] = buf[q + p * 3]; src[p * 4 + 1] = buf[q + p * 3 + 1]; src[p * 4 + 2] = buf[q + p * 3 + 2]; src[p * 4 + 3] = 255; }
  const tw = 384, th = Math.max(1, Math.round((tw * H) / W));
  const thumb = PX.areaDownscale(src, W, H, tw, th);
  const tplan = SD.scalePlan(plan, tw / W, th / H, tw, th);
  for (const pal of pals) {
    for (const [size, s, w, h, pl] of [['full', src, W, H, plan], ['thumb', thumb, tw, th, tplan]] as const) {
      const a = new Uint8ClampedArray(s.length), b = new Uint8ClampedArray(s.length);
      ref[pal](s, b, w, h, pl);
      // the port, timed: start (mask and map) then the rows in one go
      let t = now();
      const run = port[pal].start(s, a, w, h, pl);
      const tMap = now() - t;
      t = now();
      while (!run.step(+(process.env.ROWS ?? Infinity)));
      const tRows = now() - t;
      add(`${size} ${pal} map`, tMap); add(`${size} ${pal} rows`, tRows); add(`${size} ${pal} total`, tMap + tRows);
      compared++;
      if (Buffer.compare(Buffer.from(a.buffer), Buffer.from(b.buffer)) !== 0) { diffs++; console.log('DIFF', key, pal, size); }
      // in place gives the same bytes
      if (size === 'full' && pal === 'dark') {
        const ip = s.slice();
        port[pal](ip, ip, w, h, pl);
        compared++;
        if (sha(ip) !== sha(b)) { diffs++; console.log('DIFF in place', key); }
        // M's pass for the noisy path: the same as before (the reference's slideDark.orig getDarker)
        const mA = new Uint8ClampedArray(s.length);
        t = now();
        SD.getDarkenerM(pal)(s, mA, w, h, pl);
        add('full dark M', now() - t);
      }
    }
  }
}
const srt = (v: number[]) => [...v].sort((x, y) => x - y);
const qt = (v: number[], f: number) => srt(v)[Math.min(v.length - 1, Math.floor(v.length * f))];
console.log(`${keys.length} slides, ${compared} outputs compared, ${diffs} differ`);
for (const [k, v] of Object.entries(T)) console.log(`${k.padEnd(18)} median ${qt(v, 0.5).toFixed(1)}  p95 ${qt(v, 0.95).toFixed(1)}  max ${Math.max(...v).toFixed(1)} ms  (max at ${keys[v.indexOf(Math.max(...v)) % keys.length] ?? ''})`);
