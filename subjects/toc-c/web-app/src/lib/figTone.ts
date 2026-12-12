// Dark palette for the diagrams (WP-C2, contract K3).
//
// The SVGs come from pdftocairo and write every colour as
// rgb(R%, G%, B%) in fill and stroke attributes (35 distinct values, all
// derived from the palette in tex/preamble.tex). darkSvg() rewrites each one
// through toneDark(), so that in the dark theme every hue keeps its name:
//
//   neutral (HSL saturation under 0.2, or chroma under 0.03): white, the
//     greys and the ink. Lightness is mirrored from the page surface to the
//     text colour, so white becomes the dark surface, the ink and black
//     become the light text colour, and mid greys stay readable greys. The
//     curve is eased (power 0.8) so light grey fills, such as a grey highlight
//     band, land at the same depth as the coloured tints.
//   tint (lightness over 0.75): the pastel fills. Same hue, lightness about
//     0.25 to 0.32, saturation 0.45 to 0.55, and lowered further if needed
//     so the text colour on it keeps a contrast of at least 5:1.
//   deep tint (lightness 0.70 to 0.75): a fill one step deeper than the
//     pastels, chosen in the source to stand apart from a grey fill beside it
//     (a blue band, accent!40, against a warm grey fill).
//     It cannot go lighter in the dark (the 5:1 text rule caps it near CIE L
//     41, where the mirrored greys sit at about 35 to 40), so it goes one step
//     deeper instead, under the grey band: lightness 0.22, CIE L about 24,
//     against about 37 for diaggray.
//   strong (the rest): the stroke and text hues. Same hue and saturation,
//     lightness about 0.66 to 0.74 (deeper shades in print become lighter
//     ones here), at least 4.5:1 against the surface.
//
// The surface and text come from a palette (FIG_PALETTES): Dark's pair, which
// Night also uses, and one each for the Dusk and Contrast themes
// (ratings/themes/SPEC.md 5.4), so a diagram's white box becomes the card
// colour of the theme on screen. Dark's numbers are the ones shipped before.
//
// Import free on purpose: a node one-off can load it to print the table.

export type RGB = [number, number, number]; // 0..1

/** --surface and --text of the dark theme (styles.css). Keep in step. */
export const DARK_SURFACE: RGB = [0x1c / 255, 0x1f / 255, 0x23 / 255];
export const DARK_TEXT: RGB = [0xe9 / 255, 0xe6 / 255, 0xe0 / 255];

export interface FigPalette {
  surface: RGB;
  text: RGB;
}
/** The --surface and --text of each dark theme that draws diagrams in its own colours (Night uses Dark's). Keep in step with styles.css. */
export const FIG_PALETTES: Record<'dark' | 'dusk' | 'contrast', FigPalette> = {
  dark: { surface: DARK_SURFACE, text: DARK_TEXT },
  dusk: { surface: [0x26 / 255, 0x21 / 255, 0x1c / 255], text: [0xdc / 255, 0xd2 / 255, 0xc2 / 255] },
  contrast: { surface: [0, 0, 0], text: [1, 1, 1] },
};

/** Lightness of the diagram ink (#1F2328); anything this dark maps to the text colour. */
const INK_L = 0.14;
/** Fills lighter than this are pastel tints. */
const TINT_L = 0.75;
/** Fills from here up to TINT_L are deep tints (see above). */
const DEEP_TINT_L = 0.7;
const DEEP_TINT_DARK_L = 0.22;
const TINT_MIN_CONTRAST = 5;
const STRONG_MIN_CONTRAST = 4.5;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const c = max - min;
  if (c === 0) return [0, 0, l];
  const s = c / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / c) % 6;
  else if (max === g) h = (b - r) / c + 2;
  else h = (r - g) / c + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, clamp(s, 0, 1), l];
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb: RGB;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return [rgb[0] + m, rgb[1] + m, rgb[2] + m];
}

/** WCAG relative luminance. */
export function luminance([r, g, b]: RGB): number {
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: RGB, b: RGB): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export type ToneKind = 'neutral' | 'tint' | 'strong';

export function toneKind(c: RGB): ToneKind {
  const [, s, l] = rgbToHsl(c);
  const chroma = Math.max(...c) - Math.min(...c);
  if (s < 0.2 || chroma < 0.03) return 'neutral';
  return l > DEEP_TINT_L ? 'tint' : 'strong';
}

/** The dark theme counterpart of one diagram colour, for a palette (Dark's by default). */
export function toneDark(c: RGB, pal: FigPalette = FIG_PALETTES.dark): RGB {
  const { surface: DARK_SURFACE, text: DARK_TEXT } = pal;
  const [h, s, l] = rgbToHsl(c);
  const kind = toneKind(c);
  if (kind === 'neutral') {
    const t = Math.pow(clamp((1 - l) / (1 - INK_L), 0, 1), 0.8);
    return [0, 1, 2].map((i) => DARK_SURFACE[i] + t * (DARK_TEXT[i] - DARK_SURFACE[i])) as RGB;
  }
  if (kind === 'tint') {
    // lighter pastels stay closer to the surface, stronger ones stand out more
    const s2 = clamp(s, 0.45, 0.55);
    let l2 = l > TINT_L ? 0.24 + ((1 - l) / 0.25) * 0.08 : DEEP_TINT_DARK_L;
    let out = hslToRgb(h, s2, l2);
    while (contrast(out, DARK_TEXT) < TINT_MIN_CONTRAST && l2 > 0.16) {
      l2 -= 0.005;
      out = hslToRgb(h, s2, l2);
    }
    return out;
  }
  let l2 = clamp(0.74 - 0.25 * (l - 0.3), 0.64, 0.78);
  let out = hslToRgb(h, s, l2);
  while (contrast(out, DARK_SURFACE) < STRONG_MIN_CONTRAST && l2 < 0.9) {
    l2 += 0.005;
    out = hslToRgb(h, s, l2);
  }
  return out;
}

const pct = (v: number) => `${+(clamp(v, 0, 1) * 100).toFixed(3)}%`;
const RE_RGB_PCT = /rgb\(\s*([\d.]+)%\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/g;
const RE_HEX = /(fill|stroke|stop-color|flood-color|color)="#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})"/g;

function hexToRgb(hex: string): RGB {
  const h = hex.length === 3 ? hex.replace(/./g, (x) => x + x) : hex;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
}

/** Rewrites every colour of an SVG source to a dark palette (Dark's by default). */
export function darkSvg(src: string, pal: FigPalette = FIG_PALETTES.dark): string {
  const memo = new Map<string, string>();
  const map = (c: RGB): string => {
    const key = c.map((v) => v.toFixed(5)).join(',');
    let out = memo.get(key);
    if (!out) {
      const d = toneDark(c, pal);
      out = `rgb(${pct(d[0])}, ${pct(d[1])}, ${pct(d[2])})`;
      memo.set(key, out);
    }
    return out;
  };
  let out = src
    .replace(RE_RGB_PCT, (_m, r, g, b) => map([+r / 100, +g / 100, +b / 100]))
    .replace(RE_HEX, (_m, attr, hex) => `${attr}="${map(hexToRgb(hex))}"`);
  // anything with no fill of its own defaults to black: make that the text colour
  out = out.replace(/<svg\b[^>]*>/, (tag) => (/\sfill=/.test(tag) ? tag : tag.replace(/^<svg/, `<svg fill="${map([0, 0, 0])}"`)));
  return out;
}
