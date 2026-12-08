# WP4 report: the setting, sync and shell

Engineer: Opus (WP4 of `final/SPEC.md` section 6). Paths are relative to `subjects/comparc-a/web-app/`.

## Files changed

| File | Change |
|---|---|
| `src/lib/slideToneCore.ts` (**new**, see note) | The pure rules: `SlideTone`, `resolveDark`, `toggledTone` (Shift T), `projectTone` (reads `slideDark` defensively: `false` gives `'off'`, a bad `default` gives `'match'`), the originals list (`withOrig`, `parseOrigList`, `origRecord`, `ORIG_MAX = 400`). No DOM and no app imports. |
| `src/lib/slideTone.ts` (stub replaced) | The store of 5.2. Storage as in `figPrefs.ts`: `<prefix>:slidetone` (bare string) plus course section `slides` (`tone`, `hint`) through `sharedLoad`/`sharedSave`; `<prefix>:slideorig` (JSON array, newest last, at most 400). Nothing is written until the reader picks (a stored choice is what `touched` means). A `MutationObserver` on `data-theme`/`data-tone` keeps `dark` and `palette` current (System follows live) and writes `html[data-slides='dark']` (only with `SLIDE_DARK_ON`, `dark` and `ok`). The slides window reads and writes no storage: its `dark` starts from the first paint attribute and `setRemoteTone` is the only writer. The one time line (2.2): when a slide in the panel is dark only because of Match theme and the reader has never picked, `panelSay(..., 6000)` once, after any message on screen has gone; the flag goes to the course section (`hint`), or, without a course only, to `<prefix>:slidehint`. `toggleSlideTone` with a failed canary says "Dark slides are not available in this browser." |
| `src/components/SlideTone.tsx` (stub replaced) | `SlideColoursRow`: label above a full width `.seg` (`role="group"`, `aria-labelledby`, `aria-pressed`), the three titles of 2.1, buttons disabled with the line under them when `ok` is false. `SlideOrigToggle`: text button "Original", `aria-pressed`, label and title "Show the original slide" / "Show the dark slide"; hidden unless `SLIDE_DARK_ON && dark && ok`, the slide exists and its plan is not `'keep'` (read as `SLIDES[k].dark`, defensively). Without `onToggle` it calls `setSlideOriginal`. |
| `src/components/Chrome.tsx` | `<SlideColoursRow />` after the Theme block and before Diagram style, in every theme. |
| `src/components/Help.tsx` | Row "Slide colours: original or dark", `Option Shift T` / `Shift T`, in the Lecture slides table before the Enter row, only when `SLIDE_DARK_ON`. |
| `src/lib/shortcuts.ts` | `Shift T` and `Option Shift T` call `toggleSlideTone()` only when `SLIDE_DARK_ON` and `slidesShown()` (else the existing "slides are hidden" message). |
| `src/lib/slideLink.ts` | `WireState.slides?: 'dark'`, `orig?: true` (decoded, any other value rejected, copied through; `VERSION` stays 1). Body `{ t: 'orig'; key; on }` in `DECK_SENDS`, decoded only from the deck role with a `SLIDE` key and a boolean. `NotesApp.orig(key, on)`; the notes end handles it like the other intents (ack, then `changed()`). `DeckLink.intent` accepts it. |
| `src/components/SlideWindow.tsx` | `snapshot()` adds `slides` and `orig` from `slideTone`; `slideTone.subscribe(link.changed)`; the `orig` handler calls `setSlideOriginal` when `SLIDES[key]` exists; `applyRemote` calls `setRemoteTone(st.slides === 'dark', st.key, st.orig === true)` after `setTheme`. `deckOrig` applies the change locally at once and sends the intent (the deck holds back older states until the ack, as for a step). `<SlideOrigToggle k={shown} onToggle=...>` first in `.sw-tools`, only while linked. |
| `src/styles.css` | `.opt-stack .seg-fill` (full width segmented row), `.seg button:disabled`, `.opt-note`, and the base `.sl-orig` button (also used by WP3's placements). |
| `src/styles/slide-window.css` | `.sw-tools .sl-orig`: as tall as the link status beside it. |
| `index.html` | The bootstrap sets `data-slides="dark"` before first paint: `%NOTES_STORE%:slidetone`, overridden by the course blob's `sections.slides.tone` (the same order as the theme), else `%NOTES_SLIDE_TONE%`; nothing when that is `off`. |
| `vite.config.js` | `%NOTES_SLIDE_TONE%`: `projectTone(project.slideDark)`, or `off` when the content has no `slides/index.json`. |
| `src/lib/coursePrefs.ts` | The shared settings comment lists section `slides`, and the originals list as per part. |
| `src/lib/courseCore.check.ts` | New case: section `slides` migrates from a part's own value beside other sections, is read by the other part, and a later choice plus `hint` are shared. |
| `src/lib/slideTone.check.ts` (**new**) | See acceptance 1. |

Note on `slideToneCore.ts`: `slideTone.ts` imports `store.ts`, which imports `content.ts` (`import.meta.glob`), so it cannot load in node. The pure rules live in this new file so the check can run them; `slideTone.ts` re-exports `resolveDark` and `SlideTone`, so the interface of 5.2 is unchanged. `vite.config.js` imports `projectTone` from it, as it already imports `courseCore.ts`.

Note on `data-slides`: no source file names the attribute as a quoted string. `publish.ts` reads any quoted name ending in `-slides` as a storage key of another prefix (`KEY_TAIL`), and `'data-slides'` failed the dry run with "storage keys outside the prefix comparcanotes: data". `slideTone.ts` and `index.html` use `dataset.slides`. **WP3 must do the same** in TypeScript (CSS selectors such as `html[data-slides='dark']` are safe, because `[` precedes the name, not a quote).

## Acceptance

1. `node src/lib/slideTone.check.ts`: **pass**, `slideTone: 34 passed, 0 failed`. Covers `resolveDark` over the six pairs; `decodeState` with neither field, with `slides: 'dark'`, with `orig: true`, and rejecting `slides: 'blue'`, `orig: 'yes'`, `orig: false`, `slides: true`; `decode` accepting `{ t: 'orig', key, on }` from the deck role (on and off) and rejecting it from the notes role, with a bad key, with no key and with a non boolean `on`; the originals list capping at 400 and dropping the oldest, a re-added key moving to the newest end, switching off, and a damaged or oversized stored list cleaned; `toggledTone` and `projectTone`. One more case: a real `createNotesLink` with a fake environment receives `orig` twice (two transports), calls `app.orig` once, and its next state carries `acks.DECK0001 === 2`, `orig: true` and `slides: 'dark'`. The check loads `slideLink.ts` in node through a `node:module` `registerHooks` hook that answers `project.config.ts` with a data module and adds `.ts` to the app's extensionless imports.
2. `node src/lib/courseCore.check.ts`: **pass**, `courseCore: 23 passed, 0 failed` (was 20; three new).
3. `node scripts/publish.ts --dry-run` (comparc-a): **pass**, "dry run: every check passed", built file 19.88 MB of 22.0 MB, `vite build ✓`, all existing checks green (panel layout 333, jump settle 48, pin fit 54, courseCore 23 and the rest). `slideTone.check.ts` is not run by `publish.ts` yet: that is WP2's line (see below). Run by hand above.
4. `slideDark: false`: built with a scratch config (`../notes.scratch-wp4.config.ts` = the real config plus `slideDark: false`, deleted after) to `/tmp/wp4-off`. **Pass at build level:** the bootstrap holds `tone = 'off'` (normal build: `tone = 'match'`), so no `data-slides` before first paint, and the bundle carries `slideDark:!1`. At runtime `SLIDE_DARK_ON` is then false, so: `SlideColoursRow` and `SlideOrigToggle` render nothing, `read()` touches no storage (no `sharedLoad`, so no blob write), `setSlideTone`, `toggleSlideTone` and `setSlideOriginal` return at once, the hint is never installed, `apply()` never sets the attribute, the Help row and Shift T are absent. This part is from reading the code; no runtime was run (no browser, no DOM in node).
5. Browser checks 79 to 96: **not run** (no browser allowed; the Codex agent runs them).

Also: `node src/lib/panel.check.ts` 333/0, `jumpSettle.check.ts` 48/0, `pinFit.check.ts` 54/0. No en or em dash in any file I touched (grep over all of them).

## Not verified

- Anything in a browser: the row's fit at the Large text size (estimated about 230 px of 264), the hint's timing against the "Slides on" line, the Shift T feedback, the slides window round trip, first paint.
- Types: no TypeScript compiler is installed (`node_modules/.bin` has only `vite`), and the build only strips types. I reviewed the types by hand; two casts use `as unknown as` so they hold before and after WP2 and WP3 add `slideDark` and `SlideInfo.dark`.
- comparc-b: not touched (port step).

## Choices to look at

- **Accessible name of "Original".** The spec asks for the label and title to switch between "Show the original slide" and "Show the dark slide". I set both as `aria-label` and `title`, so the visible word "Original" is not in the name when it is pressed (WCAG 2.5.3 label in name). The alternative is a fixed name "Original" with `aria-pressed` carrying the state and only the title switching. A one line change in `SlideTone.tsx` if the integrator prefers it.
- **The notes window sends `slides: 'dark'` from its resolved variant**, also when its own canary failed. The slides window runs its own canary, so it can still show dark slides.
- **The slides window's toggle shows only while linked.** Unlinked, nothing would store the change.
- **`touched` means a stored choice exists.** Shift T stores a choice too, so it also stops the one time line.

## Changes needed in other packages' files

WP2, `scripts/publish.ts`:
1. As section 6 says: `if (fs.existsSync(path.join(WEB_APP, 'src/lib/slideTone.check.ts'))) step('slide colours tests', process.execPath, ['src/lib/slideTone.check.ts']);` beside the pin fit line.
2. In the `--qa-facts` line of storage keys, add `${P}:slidetone, ${P}:slideorig` (and `${P}:slidehint`, which only a page without a course writes), so the browser agent clears them (section 8). `KEY_TAIL` needs no change (these endings are not read as prefixes).

WP2, `projects/types.ts`: the `slideDark` field of 4.3. I read it defensively (`projectTone`), so nothing breaks before it lands.

WP3:
1. Never write `'data-slides'` as a quoted string in TypeScript (use `document.documentElement.dataset.slides`), or `publish.ts` refuses the build (see above).
2. Place `<SlideOrigToggle k={shown} />` in `SlideCard` (`.sl-tools`) and `<SlideOrigToggle k={key} />` in `SlidePeek` (`.peek-nav`). The button's look is the `.sl-orig` rule in `styles.css`; a slide card may want `margin-right: 4px` beside the icon tools.
3. `useSlideLook(key)` should be `{ dk: isDarkSlide(key, s), palette: s.palette }` over `useStore(slideTone, ...)`, and the canary calls `setDarkUnavailable()`.

Integrator, `src/lib/courseCore.ts` (not mine): its header lists the storage key endings; nothing to add, because the new keys do not end like a prefix key.
