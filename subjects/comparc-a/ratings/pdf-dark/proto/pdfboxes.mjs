// Cross check of the pixel only region classes against the PDF itself.
// `pdfimages -list` gives each embedded image's encoding (jpeg = photograph or
// screenshot, "image" = flate, i.e. line art, logo, diagram);
// `pdftohtml -xml` gives each image's box on the page (and its file type).
//   node proto/pdfboxes.mjs            -> proto/pdfboxes.json and a table
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TEST_SET } from './testset.mjs';
const DIR = '/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures';
const PDF = {
  L1: 'Lec 1-3_Introduction and CPU Performance Measurement.pdf', L4: 'Lec 4-6_MIPS Instruction Set.pdf',
  L7: 'Lec 7-8 Arithmetic for Computers.pdf', L10: 'Lec 10-11 ALU Design.pdf',
  L12: 'Lec 12-13 Single Cycle Datapath Implementation.pdf', L13: 'Lec 13 Single Cycle Control Unit.pdf',
  L14: 'Lec 14-15 Multicycle Datapath Implementation.pdf', L16: 'Lec 16-17 Multicycle Control.pdf',
  L18: 'Lec 18-20 Pipelined Architecture.pdf',
};
const HERE = path.dirname(new URL(import.meta.url).pathname);
const regions = JSON.parse(fs.readFileSync(path.join(HERE, 'regions.json'), 'utf8'));
const out = {};
for (const [key] of TEST_SET) {
  const [lec, n] = key.split('-');
  const pdf = path.join(DIR, PDF[lec]);
  const list = execFileSync('pdfimages', ['-list', '-f', n, '-l', n, pdf], { encoding: 'utf8' }).split('\n').slice(2).filter(Boolean)
    .map((l) => l.trim().split(/\s+/)).map((c) => ({ type: c[2], w: +c[3], h: +c[4], enc: c[8] }));
  let boxes = null;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pdfbox-'));
  try {
    execFileSync('pdftohtml', ['-xml', '-f', n, '-l', n, pdf, path.join(tmp, 'p')], { timeout: 25000, stdio: 'ignore' });
    const xml = fs.readFileSync(path.join(tmp, 'p.xml'), 'utf8');
    const pw = +/<page[^>]* width="(\d+)"/.exec(xml)[1], s = 1280 / pw;
    boxes = [...xml.matchAll(/<image top="(-?\d+)" left="(-?\d+)" width="(\d+)" height="(\d+)" src="[^"]*\.(\w+)"/g)]
      .map((m) => ({ x: Math.round(m[2] * s), y: Math.round(m[1] * s), w: Math.round(m[3] * s), h: Math.round(m[4] * s), file: m[5] }));
  } catch (e) { boxes = 'timeout'; }
  fs.rmSync(tmp, { recursive: true, force: true });
  out[key] = { images: list, boxes };
  const prot = (regions[key]?.regions ?? []).filter((r) => ['photo', 'dark', 'lighton'].includes(r.kind)).map((r) => `${r.kind} ${r.x},${r.y} ${r.w}x${r.h}`);
  console.log(`${key.padEnd(7)} pdfimages: ${list.map((i) => `${i.type}/${i.enc} ${i.w}x${i.h}`).join(', ') || 'none'}`);
  console.log(`        boxes: ${boxes === 'timeout' ? 'TIMEOUT' : boxes.map((b) => `${b.file} ${b.x},${b.y} ${b.w}x${b.h}`).join(', ') || 'none'}`);
  console.log(`        pixel protected: ${prot.join(', ') || 'none'}`);
}
fs.writeFileSync(path.join(HERE, 'pdfboxes.json'), JSON.stringify(out, null, 1));
