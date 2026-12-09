// Graph series palettes: search and report. Research for ../SPEC.md section 7.
// Finds, for each theme surface, five named hues (blue, red, green, amber,
// violet) that stay apart for normal vision and under protanopia and
// deuteranopia (Machado 2009, severity 1.0; distance = OKLab x 100), inside
// the lightness band of the mode, with chroma 0.10 or more and 3:1 against
// the surface. Usage: node palette-search.mjs <path to validate_palette.js>
// Nothing is installed; the validator is the dataviz skill's own script.
import { pathToFileURL } from 'node:url';
const V = await import(pathToFileURL(process.argv[2]).href);

const MACHADO = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
};
const lin2s = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const s2lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function oklabFromLin([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function linFromOklch(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const inGamut = (rgb) => rgb.every((c) => c >= -0.0005 && c <= 1.0005);
const hexOf = (rgb) => '#' + rgb.map((c) => Math.round(Math.max(0, Math.min(1, lin2s(Math.max(0, Math.min(1, c))))) * 255).toString(16).padStart(2, '0')).join('');
const linOfHex = (h) => [1, 3, 5].map((i) => s2lin(parseInt(h.slice(i, i + 2), 16) / 255));
const sim = (rgb, k) => MACHADO[k].map((row) => Math.max(0, Math.min(1, row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2])));
const dE = (a, b) => 100 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function dists(h1, h2) {
  const a = linOfHex(h1), b = linOfHex(h2);
  return { n: dE(oklabFromLin(a), oklabFromLin(b)), p: dE(oklabFromLin(sim(a, 'protan')), oklabFromLin(sim(b, 'protan'))), d: dE(oklabFromLin(sim(a, 'deutan')), oklabFromLin(sim(b, 'deutan'))) };
}

// hue windows in OKLCH degrees: the colour must still read as its name
const HUES = { blue: [238, 262], red: [20, 34], green: [142, 162], amber: [68, 88], violet: [292, 318] };
const NAMES = Object.keys(HUES);
const THEMES = {
  light: { mode: 'light', surface: '#fffefb' },
  paper: { mode: 'light', surface: '#fbf6e8' },
  sepia: { mode: 'light', surface: '#f3ead4' },
  dark: { mode: 'dark', surface: '#1c1f23' },
  dusk: { mode: 'dark', surface: '#26211c' },
  night: { mode: 'dark', surface: '#131416' },
  contrast: { mode: 'dark', surface: '#000000' },
};
const BAND = { light: [0.43, 0.78], dark: [0.48, 0.7] };

// candidates per hue: every in-gamut (L, C, h) on a grid that clears 3:1
function candidates(name, mode, surface, bold) {
  const [h0, h1] = HUES[name], [lo, hi] = BAND[mode], out = [];
  for (let L = lo + 0.005; L <= hi - 0.004; L += 0.015)
    for (let h = h0; h <= h1; h += 4) {
      // the strongest chroma in gamut at this L and h, and a calmer one
      let cmax = 0;
      for (let C = 0.1; C <= 0.3; C += 0.005) if (inGamut(linFromOklch(L, C, h))) cmax = C;
      if (cmax < 0.1) continue;
      for (const C of bold ? [cmax] : [Math.min(cmax, 0.13), Math.min(cmax, 0.16)]) {
        const hex = hexOf(linFromOklch(L, C, h));
        if (V.contrast(hex, surface) >= 3) out.push(hex);
      }
    }
  return [...new Set(out)];
}

function score(set) {
  let worstCvd = 99, worstN = 99;
  for (let i = 0; i < set.length; i++)
    for (let j = i + 1; j < set.length; j++) {
      const d = dists(set[i], set[j]);
      worstCvd = Math.min(worstCvd, d.p, d.d);
      worstN = Math.min(worstN, d.n);
    }
  return { worstCvd, worstN, s: Math.min(worstCvd, worstN * 0.5) };
}

function search(theme, bold, seed = 7) {
  const { mode, surface } = THEMES[theme];
  const cand = NAMES.map((n) => candidates(n, mode, surface, bold));
  let rnd = seed;
  const rand = (n) => ((rnd = (rnd * 1103515245 + 12345) & 0x7fffffff), rnd % n);
  let best = null;
  for (let restart = 0; restart < 40; restart++) {
    let cur = cand.map((c) => c[rand(c.length)]);
    let curS = score(cur).s;
    for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (let k = 0; k < cur.length; k++) {
        for (const c of cand[k]) {
          const t = cur.slice();
          t[k] = c;
          const s = score(t).s;
          if (s > curS + 1e-9) { cur = t; curS = s; moved = true; }
        }
      }
      if (!moved) break;
    }
    if (!best || curS > best.s) best = { set: cur, ...score(cur) };
  }
  return best;
}

const out = {};
for (const bold of [false, true]) {
  console.log(bold ? '\n== Bold (strongest chroma in gamut) ==' : '== Match theme (chroma 0.13 to 0.16) ==');
  for (const theme of Object.keys(THEMES)) {
    const { mode, surface } = THEMES[theme];
    const b = search(theme, bold);
    const all = V.validate(b.set, { mode, surface, pairs: 'all' });
    const row = NAMES.map((n, i) => `${n} ${b.set[i]}`).join('  ');
    console.log(`${theme.padEnd(9)} ${row}`);
    console.log(`          all pairs: worst CVD ${b.worstCvd.toFixed(1)}, worst normal ${b.worstN.toFixed(1)}; validator all-pairs ${all.ok ? 'no FAIL' : 'FAIL'}: ${all.report.map((r) => `${r[0]}=${r[1]}`).join(', ')}`);
    (out[bold ? 'bold' : 'match'] ||= {})[theme] = Object.fromEntries(NAMES.map((n, i) => [n, b.set[i]]));
  }
}
import('node:fs').then((fs) => fs.writeFileSync(new URL('./palette-search.json', import.meta.url), JSON.stringify(out, null, 2) + '\n'));
