// Self-check of the slide colours (WP4 of ratings/pdf-dark/final/SPEC.md and
// ratings/themes/SPEC.md 6.3 and 6.4): the pure rules of lib/slideToneCore.ts
// (the seven looks, Match theme in every theme, Shift T) and the wire fields
// of lib/slideLink.ts (the state fields `tone`, `slides`, `look` and `orig`,
// the `orig` message). Run with plain node (it strips the types):
//
//   node web-app/src/lib/slideTone.check.ts
//
// slideLink.ts reads the project config for its storage prefix. In the app
// that import is a Vite virtual module; here a module hook answers it with a
// small data module, so no project file is needed. Exits 1 if any case fails.

import { registerHooks } from 'node:module';
import {
  LOOK_NAME, ORIG_MAX, SLIDE_LOOKS, SLIDE_TONES, isDarkLook, isSlideLook, isSlideTone, matchLook, origRecord, parseOrigList, projectTone,
  resolveLook, toggledLook, withOrig,
} from './slideToneCore.ts';
import type { SlideLook } from './slideToneCore.ts';
import { THEME_IDS } from './themes.ts';
import type { ThemeId } from './themes.ts';

registerHooks({
  resolve(specifier, context, next) {
    if (/(^|\/)project\.config(\.ts)?$/.test(specifier)) {
      return { url: 'data:text/javascript,' + encodeURIComponent('export default {"storagePrefix":"tonecheck"};'), shortCircuit: true };
    }
    // the app's own imports leave out ".ts" (Vite adds it)
    if (specifier.startsWith('.') && !/\.[a-z]+$/.test(specifier)) return next(specifier + '.ts', context);
    return next(specifier, context);
  },
});
const L = await import('./slideLink.ts');

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string) {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name);
  }
}

/* ------------------------------------------------------------- the choice */

// the lists and names
ok(SLIDE_LOOKS.join() === 'original,paper,sepia,dark,dusk,night,contrast', 'the seven looks in picker order');
ok(SLIDE_TONES.join() === 'match,' + SLIDE_LOOKS.join(), 'Match theme first, then the looks');
ok(SLIDE_TONES.every((t) => typeof LOOK_NAME[t] === 'string' && LOOK_NAME[t].length > 0) && LOOK_NAME.match === 'Match theme', 'every choice has a name');
ok(SLIDE_LOOKS.filter((l) => isDarkLook(l)).join() === 'dark,dusk,night,contrast', 'the four dark looks');
ok(SLIDE_LOOKS.every(isSlideLook) && !isSlideLook('match') && !isSlideLook('banana') && !isSlideLook(null), 'isSlideLook');
ok(SLIDE_TONES.every(isSlideTone), 'every choice is valid');
ok(!isSlideTone('banana') && !isSlideTone('light') && !isSlideTone('system') && !isSlideTone(null) && !isSlideTone(3), 'anything else is not');
// the values stored before this change are still valid
ok(isSlideTone('match') && isSlideTone('original') && isSlideTone('dark'), 'the three old values');

// Match theme: Light gives Original, every other theme its namesake
const MATCH: Record<ThemeId, SlideLook> = { light: 'original', paper: 'paper', sepia: 'sepia', dark: 'dark', dusk: 'dusk', night: 'night', contrast: 'contrast' };
for (const t of THEME_IDS) {
  ok(matchLook(t) === MATCH[t], `Match theme in ${t}: ${MATCH[t]}`);
  ok(resolveLook('match', t) === MATCH[t], `resolveLook match in ${t}`);
  // every other choice shows its own colour in every theme
  for (const l of SLIDE_LOOKS) ok(resolveLook(l, t) === l, `${l} in ${t}: ${l}`);
}
// today's four pairs are unchanged (Light, Paper, Dark, Night with Match theme)
ok(resolveLook('match', 'light') === 'original' && resolveLook('match', 'paper') === 'paper', 'Match theme in Light and Paper as before');
ok(resolveLook('match', 'dark') === 'dark' && resolveLook('match', 'night') === 'night', 'Match theme in Dark and Night as before');
// the request: Original is the untouched slide in Paper
ok(resolveLook('original', 'paper') === 'original', 'Original in Paper is the original');
// a stored "dark" is Dark's paper in Night too (SPEC 6.5)
ok(resolveLook('dark', 'night') === 'dark', 'Dark in Night stays Dark');

// Shift T (SPEC 6.3 and check 133), with the session memory slideTone.ts keeps
function walk(theme: ThemeId, start: SlideLook, presses: number, picks: Record<number, SlideLook> = {}): SlideLook[] {
  const last: { light?: SlideLook; dark?: SlideLook } = {};
  const remember = (l: SlideLook) => {
    if (isDarkLook(l)) last.dark = l;
    else last.light = l;
  };
  let cur = start;
  remember(cur);
  const seen: SlideLook[] = [];
  for (let i = 0; i < presses; i++) {
    if (picks[i]) {
      cur = picks[i];
      remember(cur);
    }
    remember(cur);
    cur = toggledLook(cur, theme, last);
    remember(cur);
    seen.push(cur);
  }
  return seen;
}
ok(walk('light', 'original', 2).join() === 'dark,original', 'Light, Match: Dark, then Original');
ok(walk('paper', 'paper', 2).join() === 'dark,paper', 'Paper, Match: Dark, then Paper again');
ok(walk('night', 'night', 2).join() === 'original,night', 'Night, Match: Original, then Night again');
ok(walk('dark', 'dark', 2).join() === 'original,dark', 'Dark, Match: Original, then Dark');
ok(walk('light', 'sepia', 3, { 1: 'dusk' }).join() === 'dark,sepia,dusk', 'Light: Sepia, Shift T (Dark), Dusk, Shift T: Sepia, Shift T: Dusk');
ok(walk('dusk', 'dusk', 2).join() === 'original,dusk', 'Dusk, Match: Original, then Dusk');
ok(walk('sepia', 'sepia', 2).join() === 'dark,sepia', 'Sepia, Match: Dark, then Sepia');
ok(toggledLook('original', 'light', {}) === 'dark' && toggledLook('contrast', 'light', {}) === 'original', 'no memory: Dark or Original');
ok(toggledLook('paper', 'contrast', {}) === 'contrast' && toggledLook('contrast', 'sepia', {}) === 'sepia', "no memory: the theme's own look when it is of the other kind");
ok(toggledLook('original', 'light', { dark: 'original' }) === 'dark', 'a remembered look of the wrong kind is ignored');

ok(projectTone(undefined) === 'match' && projectTone({}) === 'match', 'no slideDark: Match theme');
ok(projectTone(false) === 'off', 'slideDark: false turns it off');
ok(projectTone({ default: 'original' }) === 'original' && projectTone({ default: 'dark', decks: { L1: 'keep' } }) === 'dark', 'the project default');
ok(SLIDE_TONES.every((t) => projectTone({ default: t }) === t), 'every choice can be the project default');
ok(projectTone({ default: 'banana' }) === 'match' && projectTone('dark') === 'match', 'a bad default falls back to Match theme');

/* ------------------------------------------------------ the originals list */

const keys = Array.from({ length: ORIG_MAX + 1 }, (_, i) => `L1-${i + 1}`);
let list: string[] = [];
for (const k of keys) list = withOrig(list, k, true);
ok(ORIG_MAX === 400 && list.length === 400, 'caps at 400');
ok(list[0] === 'L1-2' && list[399] === `L1-${ORIG_MAX + 1}`, 'drops the oldest, newest last');
list = withOrig(list, 'L1-2', true);
ok(list.length === 400 && list[399] === 'L1-2' && list[0] === 'L1-3', 'switching one on again moves it to the newest end');
list = withOrig(list, 'L1-2', false);
ok(list.length === 399 && !list.includes('L1-2'), 'switching off removes it');
ok(withOrig([], 'L1-1', false).length === 0, 'switching off a slide not in the list');
const parsed = parseOrigList(['L1-1', 'L1-2', 'L1-1', 7, 'bad key!', ...keys]);
ok(parsed.length === 400 && parsed[399] === `L1-${ORIG_MAX + 1}` && !parsed.includes('bad key!'), 'a stored list is cleaned and capped');
ok(parseOrigList({ a: 1 }).length === 0 && parseOrigList(null).length === 0, 'a damaged list is empty');
const rec = origRecord(['L1-1', 'L4-3']);
ok(rec['L1-1'] === true && rec['L4-3'] === true && Object.keys(rec).length === 2, 'the lookup record');

/* -------------------------------------------------------------- the wire */

const base = {
  key: 'L1-2',
  set: ['L1-2'],
  i: 0,
  mode: 'follow',
  none: false,
  readKey: 'L1-2',
  sec: 'sec-1',
  readTick: 'L1-2',
  view: 'notes',
  theme: 'dark',
};
const plain = L.decodeState(base);
ok(!!plain && !('slides' in plain) && !('orig' in plain), 'a state without the new fields passes (an older notes page)');
const dk = L.decodeState({ ...base, slides: 'dark' });
ok(dk?.slides === 'dark' && !('orig' in (dk || {})), 'slides: dark is copied through');
const og = L.decodeState({ ...base, slides: 'dark', orig: true });
ok(og?.slides === 'dark' && og?.orig === true, 'orig: true is copied through');
ok(L.decodeState({ ...base, slides: 'blue' }) === null, "slides: 'blue' is rejected");
ok(L.decodeState({ ...base, orig: 'yes' }) === null, "orig: 'yes' is rejected");
ok(L.decodeState({ ...base, orig: false }) === null && L.decodeState({ ...base, slides: true }) === null, 'other values are rejected too');

// the themes' tones and the slide looks (ratings/themes/SPEC.md 6.4)
for (const t of ['paper', 'sepia', 'dusk', 'night', 'contrast']) ok(L.decodeState({ ...base, tone: t })?.tone === t, `tone ${t} is copied through`);
for (const t of ['light', 'dark', 'system', 'banana', 3]) ok(L.decodeState({ ...base, tone: t }) === null, `tone ${t} is rejected`);
ok(!('look' in (plain || {})), 'a state without look passes (a notes page built before the slide looks)');
for (const l of SLIDE_LOOKS) ok(L.decodeState({ ...base, look: l })?.look === l, `look ${l} is copied through`);
for (const l of ['match', 'light', 'banana', true, 1]) ok(L.decodeState({ ...base, look: l }) === null, `look ${l} is rejected`);
const all = L.decodeState({ ...base, tone: 'dusk', slides: 'dark', look: 'contrast', orig: true });
ok(all?.tone === 'dusk' && all?.slides === 'dark' && all?.look === 'contrast' && all?.orig === true, 'every field together');

const DOC = 'L1+L4:abc';
const head = (role: 'deck' | 'notes', seq = 1) => ({ ch: L.CHANNEL, v: L.VERSION, doc: DOC, k: 'SID12345', from: 'DECK0001', role, seq });
const m = L.decode({ ...head('deck'), t: 'orig', key: 'L1-2', on: true }, DOC);
ok(m?.t === 'orig' && m.key === 'L1-2' && m.on === true, 'orig from the slides window is accepted');
ok(L.decode({ ...head('deck'), t: 'orig', key: 'L1-2', on: false }, DOC)?.t === 'orig', 'orig off is accepted');
ok(L.decode({ ...head('notes'), t: 'orig', key: 'L1-2', on: true }, DOC) === null, 'orig from the notes window is rejected');
ok(L.decode({ ...head('deck'), t: 'orig', key: 'L1 2!', on: true }, DOC) === null, 'orig with a bad key is rejected');
ok(L.decode({ ...head('deck'), t: 'orig', on: true }, DOC) === null, 'orig without a key is rejected');
ok(L.decode({ ...head('deck'), t: 'orig', key: 'L1-2', on: 'yes' }, DOC) === null, 'orig without a boolean is rejected');

// the notes end routes it to the app and acknowledges it in its next state
const sent: unknown[] = [];
const origs: [string, boolean][] = [];
let ids = 0;
const env = {
  doc: DOC,
  now: () => 1000,
  setTimer: () => undefined,
  clearTimer: () => {},
  soon: (fn: () => void) => fn(),
  newId: () => `NOTE${String(++ids).padStart(4, '0')}`,
  postTo: () => true,
  broadcast: (msg: unknown) => {
    sent.push(msg);
    return { channel: true, storage: false };
  },
  transportState: () => ({ channel: 'ok' as const, storage: 'unused' as const }),
  openWindow: () => null,
  isClosed: () => true,
  closeWindow: () => {},
  focusWindow: () => {},
  deckUrl: (k: string) => `?deck=1&k=${k}`,
  loadSid: () => 'SID12345',
  saveSid: () => {},
  loadOut: () => false,
};
const notes = L.createNotesLink(env as never, {
  snapshot: () => ({ ...base, slides: 'dark' as const, ...(origs.length && origs[origs.length - 1][1] ? { orig: true as const } : {}) }) as never,
  step: () => {},
  show: () => {},
  follow: () => {},
  goto: () => {},
  orig: (key, on) => origs.push([key, on]),
  isOut: () => false,
  setOut: () => {},
  blocked: () => {},
});
notes.receive({ ...head('deck', 1), t: 'hello' }, 'channel');
notes.receive({ ...head('deck', 2), t: 'orig', key: 'L1-2', on: true }, 'channel');
notes.receive({ ...head('deck', 2), t: 'orig', key: 'L1-2', on: true }, 'channel'); // the same message by a second transport
ok(origs.length === 1 && origs[0][0] === 'L1-2' && origs[0][1] === true, 'the notes window applies orig once');
const last = sent.filter((x) => (x as { t?: string }).t === 'state').pop() as { st?: { orig?: boolean; slides?: string }; acks?: Record<string, number> } | undefined;
ok(last?.acks?.DECK0001 === 2 && last?.st?.orig === true && last?.st?.slides === 'dark', 'its next state acknowledges it and carries the result');
notes.stop();

console.log(`slideTone: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
