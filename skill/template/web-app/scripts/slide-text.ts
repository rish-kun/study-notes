// Slide text cleaning for build-slides.ts, font aware. Plain node, no imports
// outside node, no project config needed (so the self-check and the command
// line below run anywhere).
//
// Why font aware: slide decks set math in the Symbol font, and pdftotext
// writes a Symbol glyph as its raw font code. Depending on the producer that
// code arrives as a private use character (U+F0xx: TOC "k \uf03e= 0" is
// "k >= 0", "\uf053" is a capital sigma, "\uf064" a small delta), as a Latin 1
// character (OS "\u00de" is "implies", "\u00a3" is "less or equal") or as plain
// ASCII ("S" in a Symbol run is a capital sigma, "D" a capital delta). The
// same Latin 1 character in a text font is itself (a real pound sign stays a
// pound sign). So the font of every character decides:
//
//   1. pdftohtml -xml (poppler, installed with pdftotext) gives each page as
//      runs of text with their font family. parsePdfXml() reads them.
//   2. Every run in a Symbol font or a dingbat font (Wingdings, Webdings,
//      Monotype Sorts, Zapf Dingbats) is placed in the pdftotext page text by
//      its own characters plus the characters of the runs around it; a
//      placement is used only when it is unique.
//   3. A character in a placed Symbol run is mapped with SYMBOL_ENCODING (the
//      Adobe Symbol encoding: font code to Unicode, verified against the
//      Standard Symbols AFM shipped with Ghostscript and the Adobe Glyph List;
//      table below). A character in a placed dingbat run is a bullet when it
//      starts its line (dropped) and an unknown otherwise.
//   4. A non ASCII character that was not placed takes the font that drew it
//      on that page, when exactly one font kind drew it there.
//   5. Unknowns are kept as they are and listed (cleanSlideText().unknown) so
//      build-slides can flag the page for a look at the slide image: a dingbat
//      inside a line, a private use character no Symbol font drew, a Latin 1
//      character that is both a math sign and a Symbol code (times, divide,
//      not, micro, middle dot), an ASCII Symbol run that could not be placed.
//
// Without font information (pdftohtml failed) only step 5 applies: a private
// use character that starts its line is a bullet, any other one is an unknown;
// every other character is kept.
//
// Command line (no project needed):
//   node scripts/slide-text.ts <deck.pdf> [first [last]]          cleaned text and unknowns per page
//   node scripts/slide-text.ts --fixture <deck.pdf> <page>        JSON {raw, runs} for a regression fixture

import { execFile, execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

export interface FontRun {
  font: string; // font family as pdftohtml prints it, subset prefix removed ("SymbolMT")
  text: string; // the run's text, tags removed, entities decoded
}

export interface CleanResult {
  lines: string[];
  /** Characters kept as they are because their meaning is not known, for example "U+F04D (MT-Extra)". */
  unknown: string[];
}

/* ------------------------------------------------------------ encodings */

// Adobe Symbol encoding, font code to Unicode, for the codes whose meaning is
// not the ASCII character of the same code. Source: Ghostscript's
// fonts/s050000l.afm (Standard Symbols, the metric clone of Symbol; "C code ;
// N glyphname") joined with the Adobe Glyph List (glyphlist.txt in TeX Live).
// Three glyphs use the Greek letter instead of the AGL's math form (0x44
// Delta, 0x57 Omega, 0x6D mu) so that search finds them; 0xD2 to 0xD4 and
// 0xE2 to 0xE4 (serif and sans registered, copyright, trademark) use the
// plain signs. An empty string is a construction piece of a tall bracket,
// brace, integral, radical or arrow (AGL private use F6xx and F8xx): it draws
// part of a sign and is dropped. Codes 0x20 to 0x7E not listed are the ASCII
// character itself (digits, brackets, "+", "=", "<", ">").
const SYMBOL_ENCODING: Record<number, string> = {
  0x22: '\u2200', 0x24: '\u2203', 0x27: '\u220b', 0x2a: '\u2217', 0x2d: '\u2212', 0x40: '\u2245', 0x41: '\u0391',
  0x42: '\u0392', 0x43: '\u03a7', 0x44: '\u0394', 0x45: '\u0395', 0x46: '\u03a6', 0x47: '\u0393', 0x48: '\u0397',
  0x49: '\u0399', 0x4a: '\u03d1', 0x4b: '\u039a', 0x4c: '\u039b', 0x4d: '\u039c', 0x4e: '\u039d', 0x4f: '\u039f',
  0x50: '\u03a0', 0x51: '\u0398', 0x52: '\u03a1', 0x53: '\u03a3', 0x54: '\u03a4', 0x55: '\u03a5', 0x56: '\u03c2',
  0x57: '\u03a9', 0x58: '\u039e', 0x59: '\u03a8', 0x5a: '\u0396', 0x5c: '\u2234', 0x5e: '\u22a5', 0x60: '',
  0x61: '\u03b1', 0x62: '\u03b2', 0x63: '\u03c7', 0x64: '\u03b4', 0x65: '\u03b5', 0x66: '\u03c6', 0x67: '\u03b3',
  0x68: '\u03b7', 0x69: '\u03b9', 0x6a: '\u03d5', 0x6b: '\u03ba', 0x6c: '\u03bb', 0x6d: '\u03bc', 0x6e: '\u03bd',
  0x6f: '\u03bf', 0x70: '\u03c0', 0x71: '\u03b8', 0x72: '\u03c1', 0x73: '\u03c3', 0x74: '\u03c4', 0x75: '\u03c5',
  0x76: '\u03d6', 0x77: '\u03c9', 0x78: '\u03be', 0x79: '\u03c8', 0x7a: '\u03b6', 0x7e: '\u223c', 0xa0: '\u20ac',
  0xa1: '\u03d2', 0xa2: '\u2032', 0xa3: '\u2264', 0xa4: '\u2044', 0xa5: '\u221e', 0xa6: '\u0192', 0xa7: '\u2663',
  0xa8: '\u2666', 0xa9: '\u2665', 0xaa: '\u2660', 0xab: '\u2194', 0xac: '\u2190', 0xad: '\u2191', 0xae: '\u2192',
  0xaf: '\u2193', 0xb0: '\u00b0', 0xb1: '\u00b1', 0xb2: '\u2033', 0xb3: '\u2265', 0xb4: '\u00d7', 0xb5: '\u221d',
  0xb6: '\u2202', 0xb7: '\u2022', 0xb8: '\u00f7', 0xb9: '\u2260', 0xba: '\u2261', 0xbb: '\u2248', 0xbc: '\u2026',
  0xbd: '', 0xbe: '', 0xbf: '\u21b5', 0xc0: '\u2135', 0xc1: '\u2111', 0xc2: '\u211c', 0xc3: '\u2118', 0xc4: '\u2297',
  0xc5: '\u2295', 0xc6: '\u2205', 0xc7: '\u2229', 0xc8: '\u222a', 0xc9: '\u2283', 0xca: '\u2287', 0xcb: '\u2284',
  0xcc: '\u2282', 0xcd: '\u2286', 0xce: '\u2208', 0xcf: '\u2209', 0xd0: '\u2220', 0xd1: '\u2207', 0xd2: '\u00ae',
  0xd3: '\u00a9', 0xd4: '\u2122', 0xd5: '\u220f', 0xd6: '\u221a', 0xd7: '\u22c5', 0xd8: '\u00ac', 0xd9: '\u2227',
  0xda: '\u2228', 0xdb: '\u21d4', 0xdc: '\u21d0', 0xdd: '\u21d1', 0xde: '\u21d2', 0xdf: '\u21d3', 0xe0: '\u25ca',
  0xe1: '\u2329', 0xe2: '\u00ae', 0xe3: '\u00a9', 0xe4: '\u2122', 0xe5: '\u2211', 0xe6: '', 0xe7: '', 0xe8: '', 0xe9: '',
  0xea: '', 0xeb: '', 0xec: '', 0xed: '', 0xee: '', 0xef: '', 0xf1: '\u232a', 0xf2: '\u222b', 0xf3: '\u2320', 0xf4: '',
  0xf5: '\u2321', 0xf6: '', 0xf7: '', 0xf8: '', 0xf9: '', 0xfa: '', 0xfb: '', 0xfc: '', 0xfd: '', 0xfe: '',
};

// Latin 1 characters that are a math sign in their own right and a different
// Symbol code (0xD7 times or dot operator, 0xF7 divide or a bracket piece,
// 0xAC not or left arrow, 0xB5 micro or proportional, 0xB7 middle dot or
// bullet): in a Symbol run they are kept and flagged, never guessed.
const AMBIGUOUS_LATIN1 = new Set([0xd7, 0xf7, 0xac, 0xb5, 0xb7]);

/** The Unicode text of one Symbol font code, or null when the code has no glyph in the encoding. */
export function symbolChar(code: number): string | null {
  if (code in SYMBOL_ENCODING) return SYMBOL_ENCODING[code];
  if (code >= 0x20 && code <= 0x7e) return String.fromCharCode(code);
  return null;
}

/* ------------------------------------------------------------ fonts */

export type FontKind = 'symbol' | 'dingbat' | 'text';

/** Symbol: the Adobe Symbol font and its clones (not "Segoe UI Symbol", which is Unicode). Dingbat: bullet fonts. */
export function fontKind(family: string): FontKind {
  const base = family.replace(/^[A-Z]{6}\+/, '').replace(/[-,](bold|italic|regular|oblique|roman).*$/i, '').replace(/\s+/g, '');
  if (/^(standard)?symbols?(mt|ps|l|sps|neu|-?regular)?$/i.test(base)) return 'symbol';
  if (/wingdings|webdings|dingbats|monotypesorts|zapf|marlett/i.test(base)) return 'dingbat';
  return 'text';
}

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = (s: string) =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
      e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITY[e.toLowerCase()] ?? m,
    );

/** Runs per page (1-based page number) from `pdftohtml -xml -i -stdout` output. Font ids are global to the document. */
export function parsePdfXml(xml: string): Map<number, FontRun[]> {
  const fonts = new Map<string, string>();
  for (const m of xml.matchAll(/<fontspec\b[^>]*\bid="(\d+)"[^>]*\bfamily="([^"]*)"/g)) fonts.set(m[1], decode(m[2]).replace(/^[A-Z]{6}\+/, ''));
  const pages = new Map<number, FontRun[]>();
  for (const pm of xml.matchAll(/<page\b[^>]*\bnumber="(\d+)"[^>]*>([\s\S]*?)<\/page>/g)) {
    const runs: FontRun[] = [];
    for (const m of pm[2].matchAll(/<text\b[^>]*\bfont="(\d+)"[^>]*>([\s\S]*?)<\/text>/g)) {
      runs.push({ font: fonts.get(m[1]) ?? '?', text: decode(m[2]) });
    }
    pages.set(+pm[1], runs);
  }
  return pages;
}

/* ------------------------------------------------------------ placing runs */

const isSpace = (c: string) => /\s/.test(c);
const hex = (c: string) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;

/**
 * For each character position of `raw`, the run that drew it, when the run's
 * place is unique (step 2). Only Symbol and dingbat runs are placed.
 */
function placeRuns(raw: string, runs: FontRun[]): { owner: (number | undefined)[]; unplaced: number[] } {
  const keep: number[] = []; // positions in raw of the non space characters
  let P = '';
  // indexed by UTF-16 unit throughout, as cleanSlideText walks raw
  for (let i = 0; i < raw.length; i++) {
    if (!isSpace(raw[i])) {
      keep.push(i);
      P += raw[i];
    }
  }
  const XS: string[] = [];
  const starts: number[] = [];
  let off = 0;
  for (const r of runs) {
    const t = r.text.replace(/\s+/g, '');
    starts.push(off);
    XS.push(t);
    off += t.length;
  }
  const all = XS.join('');
  const owner: (number | undefined)[] = new Array(raw.length);
  const taken = new Set<number>();
  const unplaced: number[] = [];
  runs.forEach((r, ri) => {
    if (fontKind(r.font) === 'text' || !XS[ri]) return;
    const T = XS[ri];
    const s = starts[ri];
    for (const ctx of [12, 6, 3, 0]) {
      const L = all.slice(Math.max(0, s - ctx), s);
      const R = all.slice(s + T.length, s + T.length + ctx);
      const pat = L + T + R;
      const found: number[] = [];
      for (let p = P.indexOf(pat); p !== -1 && found.length < 2; p = P.indexOf(pat, p + 1)) {
        const at = p + L.length;
        if (!taken.has(at)) found.push(at);
      }
      if (found.length === 1) {
        for (let k = 0; k < T.length; k++) {
          owner[keep[found[0] + k]] = ri;
          taken.add(found[0] + k);
        }
        return;
      }
    }
    unplaced.push(ri);
  });
  return { owner, unplaced };
}

/* ------------------------------------------------------------ cleaning */

const BULLETS = /[\u2022\u25aa\u25cf\u2023\u2043]/g;
const QUOTES: Record<string, string> = { '\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"' };
const PUA = (o: number) => o >= 0xf000 && o <= 0xf0ff;

/**
 * Clean one page of pdftotext -layout output. `runs` are that page's runs from
 * parsePdfXml(); without them only private use bullets are dropped (see the
 * header). Lines come back trimmed, spaces collapsed, never an en or em dash.
 */
export function cleanSlideText(raw: string, runs?: FontRun[] | null): CleanResult {
  raw = raw.replace(/\f/g, '');
  const unknown = new Set<string>();
  const kindsOf = new Map<string, Set<string>>(); // non ASCII char -> font kinds that drew it on this page
  const familyOf = new Map<string, string>();
  let owner: (number | undefined)[] = [];
  if (runs && runs.length) {
    for (const r of runs) {
      const k = fontKind(r.font);
      for (const c of r.text) {
        if (c.charCodeAt(0) < 0x80) continue;
        if (!kindsOf.has(c)) kindsOf.set(c, new Set());
        kindsOf.get(c)!.add(k);
        if (k !== 'text' || !familyOf.has(c)) familyOf.set(c, r.font);
      }
    }
    const placed = placeRuns(raw, runs);
    owner = placed.owner;
    // When every Symbol or dingbat occurrence of a character was placed, its
    // other occurrences on the page are text (a pound sign beside a Symbol
    // "less or equal" drawn with the same code).
    const special = new Map<string, number>();
    for (const r of runs) if (fontKind(r.font) !== 'text') for (const c of r.text) if (c.charCodeAt(0) >= 0x80) special.set(c, (special.get(c) || 0) + 1);
    const placedN = new Map<string, number>();
    owner.forEach((ri, i) => ri !== undefined && placedN.set(raw[i], (placedN.get(raw[i]) || 0) + 1));
    for (const [c, ks] of kindsOf) if (ks.has('text') && ks.size > 1 && (placedN.get(c) || 0) >= (special.get(c) || 0)) kindsOf.set(c, new Set(['text']));
    for (const ri of placed.unplaced) {
      const r = runs[ri];
      // an unplaced Symbol run matters only when some character in it means something else in Symbol
      if (fontKind(r.font) === 'symbol' && [...r.text].some((c) => c.charCodeAt(0) < 0x80 && !isSpace(c) && symbolChar(c.charCodeAt(0)) !== c)) {
        unknown.add(`"${r.text.trim()}" (${r.font}, not placed)`);
      }
    }
  }

  let out = '';
  let lineStart = true;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    const o = c.charCodeAt(0);
    if (c === '\n') {
      out += c;
      lineStart = true;
      continue;
    }
    if (isSpace(c)) {
      out += c;
      continue;
    }
    let kind: FontKind | undefined;
    let family = '';
    const ri = owner[i];
    if (ri !== undefined) {
      family = runs![ri].font;
      kind = fontKind(family);
    } else if (o >= 0x80 && kindsOf.has(c) && kindsOf.get(c)!.size === 1) {
      kind = [...kindsOf.get(c)!][0] as FontKind;
      family = familyOf.get(c) ?? '';
    } else if (o >= 0x80 && kindsOf.has(c)) {
      // drawn by more than one kind of font on this page and not placed
      if (PUA(o) || (o <= 0xff && [...kindsOf.get(c)!].some((k) => k !== 'text'))) unknown.add(`${hex(c)} (${[...kindsOf.get(c)!].join(' or ')} font)`);
      out += c;
      lineStart = false;
      continue;
    }
    let rep = c;
    if (kind === 'symbol' && !PUA(o) && o > 0xff) {
      // the producer wrote a real Unicode value for this glyph ("\u2192"): keep it
    } else if (kind === 'symbol') {
      const code = PUA(o) ? o - 0xf000 : o;
      const sym = code <= 0xff && !(!PUA(o) && AMBIGUOUS_LATIN1.has(code)) ? symbolChar(code) : null;
      if (sym === null) {
        unknown.add(`${hex(c)} (${family})`);
      } else rep = sym;
    } else if (kind === 'dingbat' || PUA(o)) {
      // a dingbat, or a private use character no Symbol font drew: a bullet at the start of its line
      // (a real arrow or math sign, U+2190 to U+22FF, stays even there: a derivation line can start with one)
      if (lineStart && !(o >= 0x2190 && o <= 0x22ff)) rep = ' ';
      else if (!PUA(o) && o > 0xff) {
        // a real Unicode value from the font's own map (a production arrow "\u2192"): keep it
      } else unknown.add(`${hex(c)} (${family || 'no font information'})`);
    } else rep = QUOTES[c] ?? c;
    out += rep;
    if (rep.trim()) lineStart = false;
  }

  const lines: string[] = [];
  for (let line of out.split('\n')) {
    line = line
      .replace(BULLETS, ' ')
      .replace(/\s+[\u2013\u2014]\s+/g, ' - ')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    if (line) lines.push(line);
  }
  return { lines, unknown: [...unknown] };
}

/* ------------------------------------------------------------ poppler */

const BIG = { maxBuffer: 512 * 1024 * 1024, encoding: 'utf8' as const };

/** Runs per page of a whole deck, or null when pdftohtml fails (the caller warns and cleans without fonts). */
export function deckRuns(pdf: string): Map<number, FontRun[]> | null {
  try {
    return parsePdfXml(execFileSync('pdftohtml', ['-xml', '-i', '-stdout', '-q', '-enc', 'UTF-8', pdf], { ...BIG, stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    return null;
  }
}

/** deckRuns without blocking: build-slides.ts reads every deck's fonts while the others render. */
export async function deckRunsAsync(pdf: string): Promise<Map<number, FontRun[]> | null> {
  try {
    const { stdout } = await promisify(execFile)('pdftohtml', ['-xml', '-i', '-stdout', '-q', '-enc', 'UTF-8', pdf], { ...BIG });
    return parsePdfXml(stdout);
  } catch {
    return null;
  }
}

function pageText(pdf: string, n: number): string {
  return execFileSync('pdftotext', ['-f', String(n), '-l', String(n), '-layout', '-enc', 'UTF-8', pdf, '-'], { ...BIG, stdio: ['ignore', 'pipe', 'ignore'] });
}

function main(argv: string[]): number {
  if (argv[0] === '--fixture') {
    const [pdf, page] = [argv[1], +argv[2]];
    if (!pdf || !page) return usage();
    const runs = deckRuns(pdf)?.get(page) ?? [];
    console.log(JSON.stringify({ source: path.basename(pdf), page, raw: pageText(pdf, page), runs }, null, 1));
    return 0;
  }
  const pdf = argv[0];
  if (!pdf) return usage();
  const info = execFileSync('pdfinfo', [pdf], BIG);
  const pages = +(/^Pages:\s+(\d+)/m.exec(info)?.[1] ?? 0);
  const first = argv[1] ? +argv[1] : 1;
  const last = argv[2] ? +argv[2] : argv[1] ? first : pages;
  const runs = deckRuns(pdf);
  if (!runs) console.log('warn  pdftohtml failed: cleaning without font information');
  let flagged = 0;
  const end = Math.min(last, pages);
  // one pdftotext call for the range, pages split by form feeds
  const texts = execFileSync('pdftotext', ['-f', String(first), '-l', String(end), '-layout', '-enc', 'UTF-8', pdf, '-'], { ...BIG, stdio: ['ignore', 'pipe', 'ignore'] }).split('\f');
  for (let n = first; n <= end; n++) {
    const r = cleanSlideText(texts[n - first] ?? '', runs?.get(n));
    console.log(`== page ${n}${r.unknown.length ? `  UNMAPPED: ${r.unknown.join(', ')}` : ''}`);
    console.log(r.lines.join('\n'));
    if (r.unknown.length) flagged++;
  }
  console.log(`slide-text: pages ${first} to ${Math.min(last, pages)}, ${flagged} with unmapped glyphs (compare those with the slide image)`);
  return 0;
}

function usage(): number {
  console.log('usage: node scripts/slide-text.ts <deck.pdf> [first [last]] | --fixture <deck.pdf> <page>');
  return 2;
}

// import.meta.main: a path compare fails under /tmp, which is /private/tmp on macOS (main never ran there)
if (import.meta.main) {
  process.exitCode = main(process.argv.slice(2));
}
