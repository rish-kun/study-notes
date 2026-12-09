# Subject icons: implementation report

Per-subject page icons: the default pixel-art icon with a two-letter badge in
the bottom-right corner (cream letters on a dark green rounded rectangle with
a 2 px cream outline). Only the template and `skill/scripts` changed; nothing
under `subjects/comparc-a` or `subjects/comparc-b` apart from this report.
Nothing installed. No git writes.

## Files

| File | Change |
| :- | :- |
| `skill/template/web-app/scripts/subject-icon.ts` | new. PNG decoder and encoder (8-bit RGBA, non-interlaced, all five filters, CRC checked, `node:zlib` only); `badgeFromTitle`, `subjectTitle`, `projectBadge`, `badgeProblem`; hand-written 5x7 and 3x5 pixel fonts (A-Z, 0-9); `drawBadge`, `badgeBox`, `iconSet` (64, 32, 16 px); `badgeIndexHtml` (rewrites the index.html icon link); `pageIconBase64`; `downscale` (box filter) |
| `skill/template/web-app/scripts/subject-icon.check.ts` | new. 102 checks (see below) |
| `skill/template/web-app/vite.config.js` | `projectHtml` (transformIndexHtml) runs `badgeIndexHtml(html, projectBadge(project))` after the placeholders |
| `skill/template/web-app/projects/types.ts` | `iconBadge?: string` on `ProjectConfig`, documented |
| `skill/template/web-app/scripts/project-env.ts` | `appConfig` drops `iconBadge` (the page never needs it) |
| `skill/template/web-app/scripts/publish.ts` | guard: an invalid `iconBadge` is REFUSED; runs `subject-icon.check.ts` with the other tests; after the build, fails unless the page's first icon link is the template icon with this project's badge; the "built file" line names the badge; `--qa-facts` prints `qa    page icon badge "SP" (...)` |
| `skill/scripts/site.ts` | `pageIcon(html)` (first `<link rel="icon">`, only a `data:image/png;base64,iVBORw0KGgo...` URI), `subjectIcons(repo, m)` (reads the first 256 KB of each `docs/<slug>/index.html`); `renderIndex(m, icons = {})` puts `<img class="icon" src="<data URI or favicon.png>" alt="" width="28" height="28">` before the title inside the card's `h2 a` (title now in a `<span>`); `writeHome` and `checkSite` pass the icons, so output stays deterministic and the stale-home check covers icons |
| `skill/scripts/site.check.ts` | 19 new checks: icon taken from the page, first link only, remote and non-PNG icons not taken, fallback to favicon.png, a split course shows its first page's icon, 28 px and empty alt, no external request, deterministic, check passes, stale icon detected |
| `skill/template/README.md` | new section "The page icon (`iconBadge`)"; the site paragraph mentions the card icon; the checks paragraph lists `subject-icon.check.ts` |
| `skill/references/CONTENT_FORMAT.md` | `notes.config.ts` row names `iconBadge` |
| `skill/SKILL.md` | step 2 (Scaffold): one sentence on the badge and when to set `iconBadge` |

## Design decisions

- **Subject title** for the default letters: `course.name`, then `ui.subject`, then `docTitle` (then `pageTitle`). `course.name` is identical on every part of a split course, so all parts get the same icon. comparc-a and comparc-b both give CA.
- **Three sizes, not one.** The 64 px badge (5x7 font at 2x, letters 22 x 14, badge 30 x 22) reads well at 32 px, but downscaled to 16 px its strokes are half a pixel wide and the letters blur into a smudge (see `/tmp/subject-icons/*-16-from64-zoom.png`). So the build writes three links: `sizes="64x64"` (first, the one site.ts reads), `32x32` (the 64 px icon halved; every badge edge and corner is on the 2x grid, so it stays two-colour crisp, which a check enforces), and `16x16` (the base icon downscaled, then its own badge in a hand-written 3x5 font at 1x: letters 7 x 5, badge 11 x 9). Browsers pick the matching size for the tab (16 on 1x screens, 32 on retina).
- **Corners on the 2x grid**: the cream and green shapes each lose a 2 x 2 notch at every corner, matching the 2x letters.
- **Placement**: flush with the bottom-right corner, so the cream outline also squares off the icon's rounded corner there (the badge reads as a sticker on the corner). Pixels outside the badge box are never changed (checked).
- **Colours**: cream `#F8EADC`, green `#2D4F3C` (sampled from the icon).
- A page without a `data:image/png` icon link is left unchanged by the build, and gets `favicon.png` on the home page.

## Checks run

- `node skill/template/web-app/scripts/subject-icon.check.ts`: 102 passed, 0 failed. Covers: index.html icon equals `skill/assets/favicon-64.png`; decode equals an independent reference decoder; encode then decode returns the base icon byte for byte; deterministic encoding; each filter type 0 to 4 in hand-made PNGs decodes like the reference and round trips; bad CRC, non-PNG and non-RGBA refused; default letters (CA, OS, TC, SP, "The Theory of Computation" TC, IA, CH, SS, P2, DS); title precedence; `iconBadge` wins; `""`, `ABC`, `ca`, `C-`, `C A`, `É`, `3`, `null` rejected; `C`, `CA`, `C2`, `42` accepted; for CA, OS, TC, M, 42 at 64 px and CA, M at 16 px: no pixel changed outside the badge box, every changed pixel opaque cream or green, letters present, box flush to the corner; badge sizes 30 x 22 and 11 x 9; a glyph sampled pixel by pixel; the 32 px badge has only cream and green; index.html gets exactly three links in order 64, 32, 16 and nothing else changes; first link is the badged 64 px icon.
- `node skill/scripts/site.check.ts`: 69 passed, 0 failed (50 existing plus 19 new).
- `node skill/template/web-app/scripts/intake-rules.check.ts`: 45 passed.
- `node skill/scripts/intake.check.ts`: fails before and independent of this work, because it reads `.../Year 3/TOC/Lec 4.pdf` from OneDrive, which `pdftotext` cannot read on this machine. Not touched.
- **Section pin fixture** (README steps 1 to 4 into `/tmp/secpins-*`): `publish.ts --dry-run --serve-copy /tmp/secpins-qa` ends `dry run: every check passed`, with `ok    subject icon tests: subject-icon.check: 101 passed` (the asset comparison is skipped outside the skill) and `ok    built file: 1.51 MB of 9.0 MB, title "Section pin fixture Notes: Lectures 1 to 2", icon badge SP`. Build and serve copy sha256 `f75d5107da67f8b893c59d860c491f5c3c2de2793c03663724b6cc01a2c4188b`. `/tmp/subject-icons/verify-fixture.ts` confirms the served HTML has three icon links (64x64, 32x32, 16x16), each equal pixel for pixel to `iconSet(base, 'SP')`, and that the first is what `site.ts` reads. `--qa-facts` prints `qa    page icon badge "SP" (initials of "Section pin fixture")`. With `iconBadge` set to `"abc"`, `"C-"` or `"ABC"`, publish.ts prints `REFUSED iconBadge must be 1 or 2 characters, each A-Z or 0-9 (upper case), got ...`; `"X9"` is accepted.
- **Real repo**: `node skill/scripts/site.ts render` then `site.ts check`: `site check: 3 subject(s), every check passed`. `docs/index.html` changed (the icon CSS and two `<img class="icon" src="favicon.png" ...>`: comparc-a and os are old builds with `href="data:,"`, so they show the fallback until republished). `docs/index.html` must be committed with this change, or `site.ts check` will fail on the old home page.

## Preview PNGs (`/tmp/subject-icons/`)

- `sheet-actual-size.png` and `sheet-zoom4.png`: CA, OS, TC and M, each at 64, 32 and 16 px side by side.
- Per badge `<T>` in CA, OS, TC, M: `<T>-64.png`, `<T>-32.png`, `<T>-16.png` (what the page ships) and `-zoom` versions (nearest neighbour 6x, 12x, 24x). `<T>-16-from64*.png` is the 64 px icon box-filtered to 16 px: the rejected one-size approach, kept for comparison.
- `SP-fixture-64.png`, `SP-fixture-32.png`, `SP-fixture-16.png`: decoded from the built fixture page.
- `site-preview/docs/index.html`: a scratch site with the fixture page (badged icon) and a copy of the old OS page (fallback icon). Its `docs/` also holds `favicon.png`.
- Scripts that made them: `preview.ts`, `verify-fixture.ts` (not part of the skill).

## Browser checks for a tester

Serve `/tmp/secpins-qa` (`python3 -I -m http.server 8765 --bind 127.0.0.1 --directory /tmp/secpins-qa`, open `/SecPins_Fixture.html`) and `/tmp/subject-icons/site-preview/docs` on another port.

1. The fixture tab shows the default icon with a dark green "SP" badge in its bottom-right corner, readable as two letters at normal tab size, on a 1x and on a retina screen if both are available.
2. In light and dark browser themes the badge is distinct from the tab strip (cream outline visible against a dark tab strip).
3. Bookmark or history entry for the fixture shows the same badged icon.
4. Site preview home page: the "Section pin fixture" card has a 28 px badged icon left of its title, vertically centred with the first line of the title; the "Operating Systems" card shows the plain site icon (fallback).
5. Hovering a card title underlines the title text only, not the icon; clicking the icon opens the notes like the title does.
6. At phone width (about 375 px) the icon and a long title wrap without overflow; the network panel shows no request for the icons (they are inline data URIs; only `favicon.png` for the fallback card, from the same origin).
