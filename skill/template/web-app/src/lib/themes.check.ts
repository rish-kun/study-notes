// Self-check of the themes and slide colours (ratings/themes/SPEC.md 5, 6
// and 8): the lists of lib/themes.ts, Option T (toggledTheme with the
// reader's last light and dark theme, as lib/store.ts drives it), the copy
// of the lists in index.html and its first paint script (run in a sandbox),
// the theme tokens of styles.css (WCAG 2 contrast of the pairs the
// stylesheets use, for the three new themes), and that every colour that
// must equal a token does: the theme swatches, the slide tints and dark
// papers of styles/slides.css, the transform's papers and inks
// (lib/slideDark.ts PALETTES) and the diagram palettes (lib/figTone.ts).
// Run with plain node (it strips the types):
//
//   node web-app/src/lib/themes.check.ts
//
// Exits 1 if any case fails.

import fs from 'node:fs';
import vm from 'node:vm';
import { THEME_IDS, THEME_KIND, THEME_NAME, THEME_PAIR, isThemeChoice, isThemeId, themeOnScreen, themeTone, toggledTheme } from './themes.ts';
import type { ThemeChoice, ThemeId, ThemeKind } from './themes.ts';
import { SLIDE_LOOKS, isDarkLook, matchLook } from './slideToneCore.ts';
import { PALETTES } from './slideDark.ts';
import { FIG_PALETTES } from './figTone.ts';

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
}
const read = (rel: string) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');

/* -------------------------------------------------------------- the lists */

ok(THEME_IDS.join() === 'light,paper,sepia,dark,dusk,night,contrast', 'seven themes in picker order');
ok(THEME_IDS.filter((t) => THEME_KIND[t] === 'light').join() === 'light,paper,sepia', 'the light kinds');
ok(THEME_IDS.filter((t) => THEME_KIND[t] === 'dark').join() === 'dark,dusk,night,contrast', 'the dark kinds');
ok((['system', ...THEME_IDS] as ThemeChoice[]).every((t) => THEME_NAME[t] && THEME_NAME[t][0] === THEME_NAME[t][0].toUpperCase()), 'every theme has a name');
ok(THEME_IDS.every((t) => THEME_KIND[THEME_PAIR[t]] !== THEME_KIND[t]), 'every pair is of the other kind');
ok(THEME_PAIR.light === 'dark' && THEME_PAIR.dark === 'light' && THEME_PAIR.paper === 'night' && THEME_PAIR.night === 'paper', "today's pairs: Light and Dark, Paper and Night");
ok(THEME_PAIR.sepia === 'dusk' && THEME_PAIR.dusk === 'sepia' && THEME_PAIR.contrast === 'light', 'the new pairs: Sepia and Dusk, Contrast to Light');
ok(['system', 'light', 'paper', 'dark', 'night'].every(isThemeChoice), 'the five values stored before this change are still valid');
ok(THEME_IDS.every(isThemeChoice) && THEME_IDS.every(isThemeId) && !isThemeId('system'), 'isThemeChoice and isThemeId');
ok(!isThemeChoice('banana') && !isThemeChoice(null) && !isThemeChoice('') && !isThemeChoice(1), 'anything else is not a theme');
ok(themeTone('system') === null && themeTone('light') === null && themeTone('dark') === null, 'System, Light and Dark carry no tone');
ok(['paper', 'sepia', 'dusk', 'night', 'contrast'].every((t) => themeTone(t as ThemeChoice) === t), 'every other theme is its own tone');
for (const t of THEME_IDS) ok(themeOnScreen(THEME_KIND[t], themeTone(t)) === t, `themeOnScreen gives ${t} back`);
ok(themeOnScreen(null, null) === 'light' && themeOnScreen('dark', null) === 'dark', 'no tone: Light or Dark');
ok(themeOnScreen('light', 'night') === 'light' && themeOnScreen('dark', 'sepia') === 'dark', 'a tone of the other kind is ignored');
ok(themeOnScreen('dark', 'banana') === 'dark' && themeOnScreen('light', 'light') === 'light', 'an unknown tone is ignored');
// every theme's slide colour under Match theme is a look of its own kind
for (const t of THEME_IDS) ok(isDarkLook(matchLook(t)) === (THEME_KIND[t] === 'dark'), `Match theme in ${t} is a look of its kind`);

/* --------------------------------------------- Option T (SPEC 6.2, check 125) */

// lib/store.ts setTheme and toggleTheme on a plain object, the same rules
interface S {
  theme: ThemeChoice;
  themeLight?: ThemeId;
  themeDark?: ThemeId;
}
const field = (t: ThemeId) => (THEME_KIND[t] === 'dark' ? 'themeDark' : 'themeLight');
const pick = (s: S, v: ThemeChoice): S => (v === 'system' ? { ...s, theme: v } : { ...s, theme: v, [field(v)]: v });
function press(s: S, system: ThemeKind = 'light'): S {
  const shown = s.theme === 'system' ? system : THEME_KIND[s.theme];
  const next = toggledTheme(s.theme, shown, { light: s.themeLight, dark: s.themeDark });
  const out: S = { ...s, theme: next, [field(next)]: next };
  if (s.theme !== 'system') out[field(s.theme)] = s.theme;
  return out;
}
{
  // run 1: Light, then Dark, then Light
  let s: S = pick({ theme: 'system' }, 'light');
  s = press(s);
  ok(s.theme === 'dark', 'run 1: Light gives Dark');
  s = press(s);
  ok(s.theme === 'light', 'run 1: and back to Light');
  // run 2
  s = pick({ theme: 'system' }, 'paper');
  s = press(s);
  ok(s.theme === 'night', 'run 2: Paper gives Night');
  s = press(s);
  ok(s.theme === 'paper', 'run 2: and back to Paper');
  s = pick(s, 'sepia');
  s = press(s);
  ok(s.theme === 'night', "run 2: Sepia gives Night (the reader's dark theme is now Night)");
  s = press(s);
  ok(s.theme === 'sepia', 'run 2: and back to Sepia');
  s = pick(pick(s, 'dusk'), 'light');
  s = press(s);
  ok(s.theme === 'dusk', 'run 2: after Dusk then Light, Light gives Dusk');
  s = press(s);
  ok(s.theme === 'light', 'run 2: and back to Light');
  const reloaded: S = JSON.parse(JSON.stringify(s)); // the settings survive a reload
  ok(press(reloaded).theme === 'dusk', 'run 2: after a reload Light still gives Dusk');
  // run 3
  s = press(pick({ theme: 'system' }, 'sepia'));
  ok(s.theme === 'dusk', 'run 3: Sepia gives Dusk');
  // System: the other kind, then back through the remembered theme
  ok(press({ theme: 'system' }, 'light').theme === 'dark' && press({ theme: 'system' }, 'dark').theme === 'light', 'System: the plain other kind');
  ok(press({ theme: 'system', themeDark: 'night' }, 'light').theme === 'night', "System: the reader's dark theme");
  ok(press({ theme: 'contrast' }).theme === 'light' && press({ theme: 'dusk' }).theme === 'sepia', 'Contrast pairs with Light, Dusk with Sepia');
  ok(toggledTheme('light', 'light', { dark: 'paper' as ThemeId }) === 'dark', 'a remembered theme of the wrong kind is ignored');
}

/* ----------------------------------------- index.html: the lists and first paint */

const html = read('../../index.html');
function mapOf(name: string): Record<string, number> {
  const m = html.match(new RegExp(`var ${name} = (\\{[^}]*\\})`));
  if (!m) return {};
  return Object.fromEntries([...m[1].matchAll(/(\w+):\s*(\d)/g)].map((x) => [x[1], +x[2]]));
}
const kinds = mapOf('kinds');
const looks = mapOf('looks');
ok(Object.keys(kinds).join() === THEME_IDS.join() && THEME_IDS.every((t) => kinds[t] === (THEME_KIND[t] === 'dark' ? 1 : 0)), 'index.html names every theme with its kind', JSON.stringify(kinds));
ok(Object.keys(looks).join() === SLIDE_LOOKS.join() && SLIDE_LOOKS.every((l) => looks[l] === (isDarkLook(l) ? 1 : 0)), 'index.html names every slide look with its kind', JSON.stringify(looks));

const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';
ok(script.includes('%NOTES_STORE%') && script.includes('%NOTES_SLIDE_TONE%') && script.includes('%NOTES_COURSE_PREFS%'), 'the first paint script has its placeholders');
ok(!/['"]data-slides['"]/.test(script) && !/['"][\w-]*-slides['"]/.test(script), 'the first paint script never quotes a name ending in -slides (publish.ts)');

// the first paint script in a sandbox: what html carries before the first frame
function firstPaint(o: { store?: object; own?: string; course?: object; tone?: string; osDark?: boolean }) {
  const attrs: Record<string, string> = {};
  const dataset: Record<string, string> = {};
  const items: Record<string, string> = { 'p:v1': JSON.stringify(o.store ?? {}) };
  if (o.own !== undefined) items['p:slidetone'] = o.own;
  if (o.course) items['c:prefs'] = JSON.stringify(o.course);
  const src = script
    .replaceAll('%NOTES_STORE%', 'p')
    .replaceAll('%NOTES_COURSE_PREFS%', o.course ? 'c:prefs' : '')
    .replaceAll('%NOTES_SLIDE_TONE%', o.tone ?? 'match');
  vm.runInNewContext(src, {
    localStorage: { getItem: (k: string) => items[k] ?? null },
    window: { matchMedia: () => ({ matches: !!o.osDark }) },
    document: { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v), dataset } },
  });
  return { theme: attrs['data-theme'], tone: attrs['data-tone'] ?? null, look: dataset.slideLook ?? null, slides: dataset.slides ?? null };
}
const fp = (o: Parameters<typeof firstPaint>[0]) => JSON.stringify(firstPaint(o));
const want = (theme: string, tone: string | null, look: string | null, slides: string | null) => JSON.stringify({ theme, tone, look, slides });
// every theme with Match theme: the theme, its tone, its look and whether the slides are dark
for (const t of THEME_IDS) {
  const look = matchLook(t);
  ok(
    fp({ store: { theme: t } }) === want(THEME_KIND[t], themeTone(t), look === 'original' ? null : look, isDarkLook(look) ? 'dark' : null),
    `first paint: ${t} with Match theme`,
    fp({ store: { theme: t } }),
  );
}
ok(fp({}) === want('light', null, null, null) && fp({ osDark: true }) === want('dark', null, 'dark', 'dark'), 'first paint: System follows the system setting');
ok(fp({ store: { theme: 'banana' }, osDark: true }) === want('dark', null, 'dark', 'dark'), 'first paint: an unknown theme falls back to System');
// the request: Paper notes with original slides, from the first frame
ok(fp({ store: { theme: 'paper' }, own: 'original' }) === want('light', 'paper', null, null), 'first paint: Paper with Original slides has no slide look');
for (const t of THEME_IDS) ok(fp({ store: { theme: t }, own: 'original' }) === want(THEME_KIND[t], themeTone(t), null, null), `first paint: Original in ${t} is untouched`);
ok(fp({ store: { theme: 'light' }, own: 'sepia' }) === want('light', null, 'sepia', null), 'first paint: Sepia slides');
ok(fp({ store: { theme: 'light' }, own: 'dusk' }) === want('light', null, 'dusk', 'dark'), 'first paint: Dusk slides are dark from the first frame');
ok(fp({ store: { theme: 'night' }, own: 'dark' }) === want('dark', 'night', 'dark', 'dark'), "first paint: a stored Dark is Dark's paper in Night too");
ok(fp({ store: { theme: 'dark' }, own: 'banana' }) === want('dark', null, 'dark', 'dark'), 'first paint: an unknown slide colour is Match theme');
// the course's choices win over the part's own
const course = { v: 1, sections: { settings: { theme: 'dusk' }, slides: { tone: 'contrast' } } };
ok(fp({ store: { theme: 'light' }, own: 'paper', course }) === want('dark', 'dusk', 'contrast', 'dark'), "first paint: the course's theme and slide colour win");
// a page built without dark slides ('off'): the light looks only, never data-slides
ok(fp({ store: { theme: 'dark' }, tone: 'off' }) === want('dark', null, 'dark', null), 'first paint, no dark slides: Match in Dark is the dimmed original');
ok(fp({ store: { theme: 'dark' }, own: 'dusk', tone: 'off' }) === want('dark', null, 'dark', null), 'first paint, no dark slides: a stored dark look reads as Match theme');
ok(fp({ store: { theme: 'light' }, own: 'paper', tone: 'off' }) === want('light', null, 'paper', null), 'first paint, no dark slides: Paper still tints');
// the project default
ok(fp({ store: { theme: 'light' }, tone: 'sepia' }) === want('light', null, 'sepia', null), 'first paint: the project default when nothing is stored');

/* ----------------------------------------------------- styles.css: the tokens */

const css = read('../styles.css');
const tokenBlock = (sel: string): Record<string, string> => {
  const at = css.indexOf(`${sel} {\n`);
  if (at < 0) return {};
  const body = css.slice(at, css.indexOf('\n}', at));
  return Object.fromEntries([...body.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2].trim()]));
};
const ROOT = tokenBlock(':root');
const DARK = tokenBlock("[data-theme='dark']");
const TOK: Record<ThemeId, Record<string, string>> = {} as never;
for (const t of THEME_IDS) {
  const base = THEME_KIND[t] === 'dark' ? { ...ROOT, ...DARK } : ROOT;
  TOK[t] = themeTone(t) ? { ...base, ...tokenBlock(`[data-tone='${t}']`) } : base;
}
for (const t of ['sepia', 'dusk', 'contrast'] as const) ok(Object.keys(tokenBlock(`[data-tone='${t}']`)).length === 27, `styles.css has the ${t} tokens (27)`);

const unhex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (h: string) => {
  const [r, g, b] = unhex(h);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a: string, b: string) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
// the pairs the stylesheets use and their WCAG 2 targets (ratings/themes/calc/contrast.mjs)
const PAIRS: [string, string, number][] = [
  ['--text', '--bg', 7], ['--text', '--surface', 7], ['--text', '--surface-2', 7],
  ['--text-muted', '--bg', 4.5], ['--text-muted', '--surface', 4.5], ['--text-muted', '--surface-2', 4.5],
  ['--accent', '--bg', 4.5], ['--accent', '--surface', 4.5], ['--accent', '--surface-2', 4.5], ['--accent', '--accent-soft', 4.5],
  ['--ok', '--ok-soft', 4.5], ['--ok', '--surface', 4.5], ['--warn', '--warn-soft', 4.5], ['--warn', '--surface', 4.5],
  ['--amber', '--amber-soft', 4.5], ['--amber', '--surface', 4.5], ['--violet', '--violet-soft', 4.5], ['--violet', '--surface', 4.5],
  ['--text', '--accent-soft', 7], ['--text', '--ok-soft', 7], ['--text', '--warn-soft', 7], ['--text', '--amber-soft', 7],
  ['--text', '--violet-soft', 7], ['--text', '--hit', 7], ['--text', '--fault', 7], ['--text', '--mark', 4.5],
  ['--on-accent', '--accent', 4.5], ['--paper-ink', '--paper', 7],
];
for (const t of ['sepia', 'dusk', 'contrast'] as const) {
  const T = TOK[t];
  const miss = PAIRS.filter(([a, b, target]) => !(ratio(T[a], T[b]) >= target)).map(([a, b]) => `${a} on ${b} ${ratio(T[a], T[b]).toFixed(2)}`);
  ok(miss.length === 0, `${t}: all ${PAIRS.length} token pairs reach their targets`, miss.join(', '));
}
ok(ratio(TOK.contrast['--border'], TOK.contrast['--bg']) >= 3 && ratio(TOK.contrast['--border'], TOK.contrast['--surface']) >= 3, 'Contrast: borders reach 3:1 (WCAG 1.4.11)');
// check 124's figures
const c124 = (t: ThemeId) => [ratio(TOK[t]['--text'], TOK[t]['--bg']), ratio(TOK[t]['--accent'], TOK[t]['--bg']), ratio(TOK[t]['--text-muted'], TOK[t]['--surface-2'])];
const atLeast = (got: number[], min: number[]) => got.every((g, i) => g >= min[i]);
ok(atLeast(c124('sepia'), [11.0, 5.9, 5.3]), 'check 124 Sepia: 11.0, 5.9, 5.3', c124('sepia').map((x) => x.toFixed(2)).join(' '));
ok(atLeast(c124('dusk'), [11.5, 8.1, 5.1]), 'check 124 Dusk: 11.5, 8.1, 5.1', c124('dusk').map((x) => x.toFixed(2)).join(' '));
ok(atLeast(c124('contrast'), [21, 12.6, 11.1]), 'check 124 Contrast: 21, 12.6, 11.1', c124('contrast').map((x) => x.toFixed(2)).join(' '));
// the shipped themes are untouched (their page and text colours)
ok(TOK.light['--bg'] === '#fbfaf7' && TOK.paper['--bg'] === '#f4ecd8' && TOK.dark['--bg'] === '#15171a' && TOK.night['--bg'] === '#0b0b0c', 'the shipped themes keep their page colours');
// print resets every tone to the light tokens
const print = css.slice(css.indexOf('@media print {'));
ok(/:root,\s*\[data-theme='dark'\],\s*\[data-tone\]\s*\{\s*--bg: #fff;/.test(print), 'print resets every theme to a white page');

/* ------------------------------------------- colours that must equal a token */

// the theme swatches draw each theme's page and ink
for (const t of THEME_IDS) {
  const m = css.match(new RegExp(`\\.theme-swatch-${t} \\{\\s*background: (#[0-9a-f]{6});\\s*color: (#[0-9a-f]{6});`));
  ok(!!m && m[1] === TOK[t]['--bg'] && m[2] === TOK[t]['--text'], `the ${t} swatch is its page and ink`, m ? `${m[1]} ${m[2]}` : 'no rule');
}
ok(css.includes('.theme-swatch-system {'), 'the System swatch');

// the slide looks: a light tint is the theme's --bg, a dark paper its --surface and a dark ink its --text
const slides = read('../styles/slides.css');
// the slide colour variables live on the slide elements, never on html or
// :root (a custom property changing on html restyles the whole page: FIX1 3)
const SL = ':is\\(\\.sl-imgbox, \\.sl-img, \\.sl-strip-item, \\.sl-thumb-img, \\.xcard-slide-thumb\\)';
ok(!/(?:^|\n|\})\s*(?::root|html(?:\[[^\]]*\])*)\s*\{[^}]*--sl-(?:paper|tint|dark-bg)\s*:/.test(slides), 'no slide colour variable is set on html or :root');
ok(new RegExp(`html\\[data-slides='dark'\\] ${SL} \\{\\s*--sl-paper: var\\(--sl-dark-bg\\);`).test(slides), 'the dark slide paper is set on the slide elements');
for (const l of ['paper', 'sepia'] as const) {
  const m = slides.match(new RegExp(`html\\[data-slide-look='${l}'\\] ${SL} \\{\\s*--sl-tint: (#[0-9a-f]{6});`));
  ok(!!m && m[1] === TOK[l]['--bg'], `the ${l} tint is the ${l} page`, m?.[1]);
}
for (const l of ['dark', 'dusk', 'night', 'contrast'] as const) {
  const m = slides.match(new RegExp(`${l === 'dark' ? '\\n' : `html\\[data-slide-look='${l}'\\] `}${SL} \\{\\s*--sl-dark-bg: (#[0-9a-f]{6});`));
  ok(!!m && m[1] === PALETTES[l].bg, `the ${l} slide box is the palette's paper`, m?.[1]);
  ok(PALETTES[l].bg === TOK[l]['--surface'] && PALETTES[l].fg === TOK[l]['--text'], `the ${l} palette is the ${l} theme's card and text`);
  // an original inside a dark look takes the palette's dim (Contrast: none)
  const dim = slides.match(new RegExp(`html\\[data-slide-look='${l}'\\] :is\\([^)]*\\):not\\(\\[data-dk\\]\\) \\{\\s*filter: brightness\\(([\\d.]+)\\);`));
  ok(PALETTES[l].dim === 1 ? !dim : !!dim && +dim[1] === PALETTES[l].dim, `the ${l} dim of an original is the palette's ${PALETTES[l].dim}`);
}
ok(!/html\[data-(theme|tone)[^\]]*\][^{]*\.(sl-img|sl-imgbox|sl-thumb|sl-strip-item|xcard-slide-thumb)/.test(slides), 'no slide image rule reads the notes theme');
// the light slide swatches: the tint multiplied over the Original swatch's colours
const mul = (c: string, t: string) => '#' + unhex(c).map((v, i) => Math.round((v * unhex(t)[i]) / 255).toString(16).padStart(2, '0')).join('');
const BASE = { p: '#ffffff', i: '#1d1c1a', h: '#0070c0', f: '#ffc000' };
ok(new RegExp(`\\.slide-swatch \\{\\s*--p: ${BASE.p};\\s*--i: ${BASE.i};\\s*--h: ${BASE.h};\\s*--f: ${BASE.f};`).test(css), 'the Original slide swatch');
for (const l of ['paper', 'sepia'] as const) {
  const t = TOK[l]['--bg'];
  const rule = `.slide-swatch-${l} { --p: ${mul(BASE.p, t)}; --i: ${mul(BASE.i, t)}; --h: ${mul(BASE.h, t)}; --f: ${mul(BASE.f, t)}; }`;
  ok(css.includes(rule), `the ${l} slide swatch is the tint over the original`, rule);
}

// the diagram palettes are the dark themes' card and text
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
for (const t of ['dark', 'dusk', 'contrast'] as const) {
  ok(hex(FIG_PALETTES[t].surface) === TOK[t]['--surface'] && hex(FIG_PALETTES[t].text) === TOK[t]['--text'], `the ${t} diagram palette is the ${t} theme's card and text`);
}
const figs = read('../styles/figures.css');
ok(figs.includes("html:is([data-tone='paper'], [data-tone='sepia']) :is(.fig-paper img, .peek-stage img, img.fig-art)"), 'Paper and Sepia multiply diagrams onto the page');
ok(TOK.sepia['--paper'] === '#f3ead4', 'the Sepia paper of a diagram');

console.log(`themes: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
