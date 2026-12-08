# Dark slides: shared context for the ideation agents

## The request (the user's words)

"add a dark mode for the pdfs, (which can be chosen separately from the dark mode on the website). it should make the pdf and it's content dark (not inverted, like basically make the bg dark and make the other changes accordingly). this is a much trickier thing to implement so i want you to research this thoroughly and think it through properly"

The user also wants the feature added to the skill template afterwards, so any design must work for any course, not only this one.

## What "the pdfs" are in this app

- The app is a study-notes site: one offline single-file HTML page per part (React 19, Vite, vite-plugin-singlefile, no server, no network at runtime).
- Lecture slide decks (PDFs) are rasterised at build time by `web-app/scripts/build-slides.ts` (read its header comment). The script uses poppler's `pdftoppm`, then `cwebp`. Output: `web-content/slides/L7-12.webp` plus `index.json`. Each slide is a 1280 x 720 WebP, lossless or lossy, whichever is smaller. The total is 10.5 MB for 339 slides, and the project budget is `slideBudgetMB: 10.1` in `notes.config.ts`, so the page is already near its size limit.
- The project may also have "source" documents (instructor notes PDFs, kind 'pages') built the same way. Comparc has none, but the template supports them.
- The slides appear in several places:
  - the slide panel beside the notes (`components/SlideRail.tsx`, a `.sl-imgbox` with two stacked `<img>` for a crossfade);
  - thumbnails and peeks (`SlidePeek.tsx`, `SlideRail.tsx`);
  - a separate slides window (`components/SlideWindow.tsx`, synced through `lib/slideLink.ts` with a BroadcastChannel-like wire that carries the theme);
  - a large view.
- Site themes: `html[data-theme]` (light or dark) plus `html[data-tone]` (paper or night). Choices: System, Light, Paper, Dark, Night. They live in `lib/store.ts` (`ThemeChoice`) and the Aa options panel in `components/Chrome.tsx`. Preferences shared across parts are in `lib/coursePrefs.ts`.
- What the site themes do to slides today is only CSS. Dark uses a brightness filter on slides, and Night uses `brightness(0.7)`. Paper uses a multiply overlay with #f4ecd8. See `styles/slides.css`.
- The source PDFs are in `notes.config.ts` (`lectures[].deck.pdf`), under `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/`.

## What the slides look like (this course)

Decode samples with `dwebp -quiet X.webp -o /tmp/x.png`. Look at them with your image reading tool.

- **Most slides:** a white background, with title text in black. Bullets are coloured: dark red, blue, green and navy. There is a raster logo banner top right (orange/blue/red "innovate achieve lead"), coloured rule lines, and a footer.
- **Datapath and pipeline slides (L12 to L18):** large line-art diagrams, often embedded raster images on a white background (for example L18-30).
- **Title slides (Lx-1):** a full-bleed photograph with a navy banner, which is already dark.
- **Lossy slides:** 107 of them, often photo-heavy.
- Other courses using the template will have different decks: Beamer (vector), scanned handouts, dark-themed decks, or charts with meaningful colours.

## Hard constraints

- **No installs:** never install software, whether pip, npm, brew or anything that `npx`/`uvx` would download. Available tools:
  - node v26 (runs `.ts` directly) and bun;
  - python3 with the standard library only (no numpy or PIL);
  - poppler (`pdftoppm`, `pdftocairo`, `pdfimages`, `pdftohtml`, `pdftotext`, `pdfinfo`), `gs`, `cwebp` and `dwebp`.
- **No browser:** no browser automation of any kind (no Chrome, Playwright or preview tools). Browser checks are done later by a separate agent. Inspect images by writing PNGs and reading them with your image tool.
- **Offline single file:** the result must work offline from a single HTML file with no network.
- **Size budget:** a design that doubles the slide bytes needs a strong reason and a budget plan.
- **Files you may touch:** do not edit anything under `web-app/src`, `skill/`, or any file outside your own output folder. Write only into your folder under `subjects/comparc-a/ratings/pdf-dark/`. Scratch files go in `/tmp/pdfdark-<yourname>/`.
- **Dashes:** no em dashes or en dashes in anything you write. Use commas, colons or parentheses.
- **Subagents:** do not start subagents.

Repository root: `/Users/rishit/Coding/study-notes`. Course project: `subjects/comparc-a` (web app at `subjects/comparc-a/web-app`, slides at `subjects/comparc-a/web-content/slides`). The `comparc-b` project is a twin for part 2. The template lives at `skill/template`.
