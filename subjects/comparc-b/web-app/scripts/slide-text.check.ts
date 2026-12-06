// Self-check of scripts/slide-text.ts (the font aware slide text cleaning
// that build-slides.ts uses). Plain node, no project config; publish.ts runs
// it. Exit 1 on any failure.
//
//   node scripts/slide-text.check.ts
//
// Fixtures in fixtures/slide-text/ are real pages, recorded with
//   node scripts/slide-text.ts --fixture <deck.pdf> <page>
// (raw pdftotext -layout text plus the pdftohtml -xml runs of that page):
//   toc-lec4-p2   TOC "Lec 4.pdf" slide 2: "k \uf03e= 0" (Symbol ">" then a text "=")
//   toc-lec4-p5   TOC slide 5: the NFA 5-tuple, sigma and delta as private use codes,
//                 element of and subset or equal, a real Unicode arrow from SymbolMT
//   os-l4-p26     OS L4 slide 26: Symbol codes as Latin 1 (tau, alpha, less or equal)
//   os-l8-p33     OS L8 slide 33: "D" in a Symbol run is a capital delta
//   os-l8-p28     OS L8 slide 28: a Symbol run that cannot be placed is flagged
//   os-l5-p71     OS L5 slide 71: Wingdings bullets at line starts are dropped
// and inline cases for the currency sign, a dingbat inside a line and a page
// without font information.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanSlideText, fontKind, parsePdfXml, symbolChar } from './slide-text.ts';
import type { FontRun } from './slide-text.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean, detail = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${detail ? `\n  ${detail}` : ''}`);
  }
}
const fx = (name: string): { raw: string; runs: FontRun[] } => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'slide-text', `${name}.json`), 'utf8'));
function page(name: string) {
  const f = fx(name);
  return cleanSlideText(f.raw, f.runs);
}
const has = (name: string, lines: string[], line: string) => ok(`${name}: "${line}"`, lines.includes(line), `lines:\n  ${lines.join('\n  ')}`);
const lacks = (name: string, lines: string[], re: RegExp) => ok(`${name}: no ${re}`, !lines.some((l) => re.test(l)), `lines:\n  ${lines.join('\n  ')}`);

/* ------------------------------------------------------------ table and fonts */

ok('Symbol 0xB3 is greater or equal', symbolChar(0xb3) === '\u2265');
ok('Symbol 0xA3 is less or equal', symbolChar(0xa3) === '\u2264');
ok('Symbol 0x53 is capital sigma', symbolChar(0x53) === '\u03a3');
ok('Symbol 0x73 is small sigma', symbolChar(0x73) === '\u03c3');
ok('Symbol 0x44 is capital delta (Greek letter)', symbolChar(0x44) === '\u0394');
ok('Symbol 0x64 is small delta', symbolChar(0x64) === '\u03b4');
ok('Symbol 0xDE is implies', symbolChar(0xde) === '\u21d2');
ok('Symbol 0xCE is element of', symbolChar(0xce) === '\u2208');
ok('Symbol 0x3E is greater', symbolChar(0x3e) === '>');
ok('Symbol 0xE6 is a bracket piece (dropped)', symbolChar(0xe6) === '');
ok('Symbol 0xF0 has no glyph', symbolChar(0xf0) === null);
ok('font kind: BCDIEE+SymbolMT', fontKind('BCDIEE+SymbolMT') === 'symbol');
ok('font kind: Symbol,Bold', fontKind('Symbol,Bold') === 'symbol');
ok('font kind: Segoe UI Symbol is Unicode text', fontKind('Segoe UI Symbol') === 'text');
ok('font kind: Wingdings-Regular', fontKind('Wingdings-Regular') === 'dingbat');
ok('font kind: MonotypeSorts', fontKind('MonotypeSorts') === 'dingbat');
ok('font kind: Calibri', fontKind('Calibri') === 'text');
{
  const xml = '<pdf2xml><page number="3" top="0"><fontspec id="0" size="9" family="ABCDEF+SymbolMT" color="#000"/><text top="1" left="2" font="0"><b>&#xF053;</b></text><text top="1" left="9" font="1">a &amp; b</text></page><page number="4"><fontspec id="1" size="9" family="Calibri" color="#000"/></page></pdf2xml>';
  const p = parsePdfXml(xml);
  ok('parsePdfXml: page 3 runs, font ids global (font 1 is declared on page 4), tags and entities decoded', JSON.stringify(p.get(3)) === JSON.stringify([{ font: 'SymbolMT', text: '\uf053' }, { font: 'Calibri', text: 'a & b' }]), JSON.stringify(p.get(3)));
}

/* ------------------------------------------------------------ real pages */

{
  const r = page('toc-lec4-p2');
  has('TOC slide 2', r.lines, 'multiple k states (k >= 0)');
  ok('TOC slide 2: nothing unknown', r.unknown.length === 0, r.unknown.join(', '));
}
{
  const r = page('toc-lec4-p5');
  has('TOC slide 5', r.lines, 'It is represented by 5 tuples N = (Q, \u03a3, \u03b4, q0, F) where');
  has('TOC slide 5', r.lines, '\u03a3: Input Alphabet');
  has('TOC slide 5', r.lines, '\u03b4: Transition Function i.e. Q \u00d7 \u03a3\u2208 \u2192 2Q');
  has('TOC slide 5', r.lines, 'q0 \u2208 Q is the Start State');
  has('TOC slide 5', r.lines, 'F \u2286 Q is the Set of Accept States.');
  lacks('TOC slide 5', r.lines, /[\uf000-\uf0ff]|\(Q, ,/);
  ok('TOC slide 5: nothing unknown (the SymbolMT arrow is real Unicode)', r.unknown.length === 0, r.unknown.join(', '));
}
{
  const r = page('os-l4-p26');
  has('OS L4 slide 26', r.lines, '3. \u03b1 , 0 \u2264 \u03b1 \u2264 1');
  has('OS L4 slide 26', r.lines, '4. Define : \u03c4 n+1 = \u03b1 tn + (1 \u2212 \u03b1 )\u03c4 n .');
  has('OS L4 slide 26', r.lines, 'Since both \u03b1 and (1 - \u03b1) are less than or equal to 1, each successive');
}
{
  const r = page('os-l8-p33');
  has('OS L8 slide 33 (ASCII D in SymbolMT)', r.lines, 'if \u0394 = \u221e \u21d2 will encompass entire program.');
  has('OS L8 slide 33', r.lines, 'if \u0394 too small will not encompass entire locality.');
  // the demand D on the same slide is a Latin D in a text font and stays one
  has('OS L8 slide 33 (text font D unchanged)', r.lines, 'if D > m(Total number of available frames) \u21d2 Thrashing');
}
{
  const r = page('os-l8-p28');
  ok('OS L8 slide 28: the unplaced Symbol run is flagged', r.unknown.some((u) => /SymbolMT, not placed/.test(u)), r.unknown.join(', '));
}
{
  const r = page('os-l5-p71');
  has('OS L5 slide 71 (Wingdings bullet dropped)', r.lines, 'Information sharing');
  lacks('OS L5 slide 71', r.lines, /\u27a2/);
}

/* ------------------------------------------------------------ inline cases */

{
  // a real pound and yen sign in a text font, beside a Symbol "less or equal" that arrives as the same code
  const raw = 'Fee: \u00a35 per page (\u00a5 600)\n  x \u00a3 y\n  \uf0a7 Caf\u00e9 prices\n';
  const runs: FontRun[] = [
    { font: 'Calibri', text: 'Fee: \u00a35 per page (\u00a5 600)' },
    { font: 'Calibri', text: 'x ' },
    { font: 'SymbolMT', text: '\u00a3' },
    { font: 'Calibri', text: ' y' },
    { font: 'Wingdings', text: '\uf0a7' },
    { font: 'Calibri', text: 'Caf\u00e9 prices' },
  ];
  const r = cleanSlideText(raw, runs);
  has('currency', r.lines, 'Fee: \u00a35 per page (\u00a5 600)');
  has('currency', r.lines, 'x \u2264 y');
  has('currency', r.lines, 'Caf\u00e9 prices');
  ok('currency: nothing unknown', r.unknown.length === 0, r.unknown.join(', '));
}
{
  // a Wingdings arrow inside a line is kept and flagged, a real Unicode arrow is kept silently
  const raw = 'No anomaly\u00e8 Stack\nS \u2192 aB\n';
  const runs: FontRun[] = [
    { font: 'Calibri', text: 'No anomaly' },
    { font: 'Wingdings-Regular', text: '\u00e8' },
    { font: 'Calibri', text: ' Stack' },
    { font: 'Calibri', text: 'S ' },
    { font: 'Wingdings', text: '\u2192' },
    { font: 'Calibri', text: ' aB' },
  ];
  const r = cleanSlideText(raw, runs);
  has('dingbat inside a line', r.lines, 'No anomaly\u00e8 Stack');
  has('dingbat inside a line', r.lines, 'S \u2192 aB');
  ok('dingbat inside a line: flagged once', r.unknown.length === 1 && /U\+00E8 \(Wingdings-Regular\)/.test(r.unknown[0]), r.unknown.join(', '));
}
{
  // no font information: a private use bullet at a line start goes, one inside a line stays and is flagged; Latin 1 stays
  const r = cleanSlideText('\uf0a7 First point costs \u00a33\nk \uf03e= 0\n', null);
  has('no fonts', r.lines, 'First point costs \u00a33');
  has('no fonts', r.lines, 'k \uf03e= 0');
  ok('no fonts: the private use character inside a line is flagged', r.unknown.length === 1 && r.unknown[0].startsWith('U+F03E'), r.unknown.join(', '));
}
{
  const r = cleanSlideText(`a ${String.fromCharCode(0x2013)} b${String.fromCharCode(0x2014)}c\n\n   \n`, []);
  ok('dashes become hyphens, empty lines go', JSON.stringify(r.lines) === JSON.stringify(['a - b-c']), JSON.stringify(r.lines));
}

console.log(`slide-text.check: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
