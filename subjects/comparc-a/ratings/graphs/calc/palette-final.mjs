// Graph palettes, final pass: one set of five named hues per mode (light,
// dark) that holds on EVERY surface of that mode, in two strengths (Match
// theme, Bold), plus the grey reference colour and the one-hue ramps for an
// ordered family. Research for ../SPEC.md section 7.
// Usage: node palette-final.mjs <path to the dataviz skill's validate_palette.js>
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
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
const okL = (hex) => oklabFromLin(linOfHex(hex))[0];

// graph surfaces: the figure paper of the light themes, the card surface of the dark ones
const SURF = {
  light: { light: '#fffefb', paper: '#fbf6e8', sepia: '#f3ead4' },
  dark: { dark: '#1c1f23', dusk: '#26211c', night: '#131416', contrast: '#000000' },
};
const BAND = { light: [0.43, 0.78], dark: [0.48, 0.7] };
// hue window (OKLCH degrees) and the lightness each name needs to read as that name
const HUES = {
  blue: { h: [240, 260], L: { light: [0.43, 0.62], dark: [0.56, 0.7] } },
  red: { h: [20, 32], L: { light: [0.43, 0.6], dark: [0.56, 0.7] } },
  green: { h: [145, 162], L: { light: [0.5, 0.72], dark: [0.56, 0.7] } },
  amber: { h: [68, 84], L: { light: [0.62, 0.78], dark: [0.62, 0.7] } },
  violet: { h: [295, 315], L: { light: [0.43, 0.66], dark: [0.5, 0.7] } },
};
const NAMES = Object.keys(HUES);

function candidates(name, mode, bold) {
  const { h: [h0, h1], L: { [mode]: [lo, hi] } } = HUES[name];
  const band = BAND[mode], out = [];
  for (let L = Math.max(lo, band[0] + 0.004); L <= Math.min(hi, band[1] - 0.004) + 1e-9; L += 0.01)
    for (let h = h0; h <= h1; h += 3) {
      let cmax = 0;
      for (let C = 0.1; C <= 0.3; C += 0.004) if (inGamut(linFromOklch(L, C, h))) cmax = C;
      if (cmax < 0.105) continue;
      const cs = bold ? [Math.min(cmax, 0.24)] : [Math.min(cmax, 0.125), Math.min(cmax, 0.15)];
      if (bold && cmax < 0.15) continue;
      for (const C of cs) {
        const hex = hexOf(linFromOklch(L, C, h));
        if (Object.values(SURF[mode]).every((s) => V.contrast(hex, s) >= 3.05)) out.push(hex);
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
function search(mode, bold) {
  const cand = NAMES.map((n) => candidates(n, mode, bold));
  if (cand.some((c) => !c.length)) return { set: null, missing: NAMES.filter((_, i) => !cand[i].length) };
  let rnd = 11;
  const rand = (n) => ((rnd = (rnd * 1103515245 + 12345) & 0x7fffffff), rnd % n);
  let best = null;
  for (let restart = 0; restart < 60; restart++) {
    let cur = cand.map((c) => c[rand(c.length)]);
    let curS = score(cur).s;
    for (let pass = 0; pass < 8; pass++) {
      let moved = false;
      for (let k = 0; k < cur.length; k++)
        for (const c of cand[k]) {
          const t = cur.slice();
          t[k] = c;
          const s = score(t).s;
          if (s > curS + 1e-9) { cur = t; curS = s; moved = true; }
        }
      if (!moved) break;
    }
    if (!best || curS > best.s) best = { set: cur, ...score(cur) };
  }
  return best;
}

// a neutral for reference series: 3:1 on every surface of the mode, as far from the five as it can be
function grey(mode, set) {
  let best = null;
  for (let L = 0.4; L <= 0.75; L += 0.005) {
    const hex = hexOf(linFromOklch(L, mode === 'light' ? 0.012 : 0.01, 80));
    if (!Object.values(SURF[mode]).every((s) => V.contrast(hex, s) >= 3.05)) continue;
    let w = 99;
    for (const c of set) { const d = dists(hex, c); w = Math.min(w, d.n * 0.5, d.p, d.d); }
    if (!best || w > best.w) best = { hex, w };
  }
  return best;
}

// one-hue ramp for an ordered family, n steps, strongest end first (the dataviz ordinal checks)
function ramp(mode, n, hue = 250) {
  const surfaces = Object.values(SURF[mode]);
  // light mode: darkest step near the ink, lightest still 2:1 on the darkest light surface; dark mode mirrored
  let lo = mode === 'light' ? 0.3 : 0.5, hi = mode === 'light' ? 0.74 : 0.92;
  for (let tries = 0; tries < 60; tries++) {
    const steps = Array.from({ length: n }, (_, i) => {
      const L = mode === 'light' ? lo + ((hi - lo) * i) / (n - 1) : hi - ((hi - lo) * i) / (n - 1);
      let C = 0.14;
      while (C > 0.02 && !inGamut(linFromOklch(L, C, hue))) C -= 0.004;
      return hexOf(linFromOklch(L, C, hue));
    });
    const faint = steps[n - 1];
    const ok = surfaces.every((s) => V.contrast(faint, s) >= 2.02);
    if (ok) return steps;
    if (mode === 'light') hi -= 0.01; else lo += 0.01;
  }
  return null;
}

const result = {};
for (const mode of ['light', 'dark']) {
  for (const bold of [false, true]) {
    const b = search(mode, bold);
    const key = `${bold ? 'bold' : 'match'}-${mode}`;
    if (!b.set) { console.log(`${key}: no candidates for ${b.missing}`); continue; }
    console.log(`\n${key}: ${NAMES.map((n, i) => `${n} ${b.set[i]} (L ${okL(b.set[i]).toFixed(2)})`).join('  ')}`);
    console.log(`  all pairs: worst CVD ${b.worstCvd.toFixed(1)}, worst normal ${b.worstN.toFixed(1)}`);
    for (const [theme, surface] of Object.entries(SURF[mode])) {
      const r = V.validate(b.set, { mode, surface, pairs: 'all' });
      const worstC = Math.min(...b.set.map((c) => V.contrast(c, surface)));
      console.log(`  on ${theme.padEnd(8)} ${surface}: validator (all pairs) ${r.ok ? 'no FAIL' : 'FAIL'} [${r.report.map((x) => `${x[0]}: ${x[1] === true ? 'pass' : x[1]}`).join('; ')}], lowest contrast ${worstC.toFixed(2)}`);
    }
    const g = grey(mode, b.set);
    console.log(`  grey ${g.hex}: nearest hue at ${g.w.toFixed(1)} (min of CVD distance and half the normal distance); contrast ${Object.entries(SURF[mode]).map(([t, s]) => `${t} ${V.contrast(g.hex, s).toFixed(2)}`).join(', ')}`);
    result[key] = { ...Object.fromEntries(NAMES.map((n, i) => [n, b.set[i]])), grey: g.hex };
  }
  for (const n of [4, 6, 8]) {
    const r = ramp(mode, n);
    if (!r) { console.log(`ramp-${mode}-${n}: none`); continue; }
    const rep = Object.entries(SURF[mode]).map(([t, s]) => `${t} ${V.validateOrdinal(r, { mode, surface: s }).ok ? 'ok' : 'FAIL'}`).join(', ');
    console.log(`ramp-${mode}-${n}: ${r.join(' ')}  ordinal checks: ${rep}; step dL ${(Math.abs(okL(r[0]) - okL(r[n - 1])) / (n - 1)).toFixed(3)}`);
    result[`ramp-${mode}-${n}`] = r;
  }
}
fs.writeFileSync(new URL('./palette-final.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
