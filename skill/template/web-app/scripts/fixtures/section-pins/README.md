# Section pin fixture

A scratch project for the section pins (`{pin:<diagram id>}` markers;
design record `subjects/comparc-a/ratings/section-pins/SPEC.md` in the
study-notes repo, sections 9.5 and 11). The published notes are never edited
for a test, so the feature is built and checked on this project. Nothing is
installed: the decks are made with the `pdflatex` the diagrams already need.

| File | What |
| :- | :- |
| `deck.tex` | the two lecture decks: L1, 10 pages at 16:9, and L2, 4 pages at 4:3, each page a large slide key (`L1-3`) and a title line |
| `part1.md`, `part2.md` | the notes (lecture L1, prefix `fx-`; lecture L2, prefix `fy-`), plain numbered filler, so a tester can name the block on the reading line ("Block far-3"). The prose never quotes a marker, not even as inline code, so the page text and a search for "pin:" find nothing (check 118) |
| `part1.tex`, `part2.tex` | the diagrams, each with its id in large type: `fx-a` near square (1.09), `fx-b` to `fx-e` ordinary (2.22; `fx-d` strong red, `fx-e` strong green), `fx-t` tall (0.35), `fx-w` a wide strip (8.2), `fy-a`, `fy-b` (1.99) |
| `notes.json` | slide titles for `web-content/slides/notes.json` |
| `bad-markers.md` | the checker's FP rule fixtures (read by `scripts/pin-markers.check.ts`) |
| `automatic.md` | short TOC B excerpts and a linked CYK correction for the automatic pin checks in `scripts/pin-markers.check.ts` |

## Build it

From the study-notes repo root (`REPO`), with `F` the folder of this README.
Every path is under `/tmp`; the storage prefix is `secpinsfix`, so a test tab
never touches a real subject's pins.

```sh
REPO="$(git rev-parse --show-toplevel)"
F="$REPO/skill/template/web-app/scripts/fixtures/section-pins"

# 1. decks
rm -rf /tmp/secpins-deck && mkdir -p /tmp/secpins-deck && cd /tmp/secpins-deck
cp "$F/deck.tex" .
pdflatex -interaction=nonstopmode -jobname=L1 '\def\deck{L1}\input{deck}'
pdflatex -interaction=nonstopmode -jobname=L2 '\def\deck{L2}\input{deck}'

# 2. project (new-project.ts refuses a folder that is not empty)
cd "$REPO" && rm -rf /tmp/secpins-fixture
node skill/scripts/new-project.ts --subject "Section pin fixture" --out /tmp/secpins-fixture \
  --lecture "L1|Pins|/tmp/secpins-deck/L1.pdf|16:9" --lecture "L2|Pins across parts|/tmp/secpins-deck/L2.pdf|4:3" \
  --prefixes fx-,fy- --id secpins --storage-prefix secpinsfix --tmp-prefix secpinsfix \
  --output-dir /tmp/secpins-out --html SecPins_Fixture.html --build-slides

# 3. content, diagrams, the explanation checks as warnings (the filler is not written to the standard)
cd /tmp/secpins-fixture
cp "$F/part1.md" "$F/part2.md" web-content/
cp "$F/part1.tex" "$F/part2.tex" tex/parts/
cp "$F/notes.json" web-content/slides/notes.json
perl -0pi -e 's/  checks: \{\n/  checks: {\n    explain: "warn",\n/' notes.config.ts
tex/build-part.sh part1 && tex/build-part.sh part2
python3 -I tex/extract_diagrams.py part1 && python3 -I tex/extract_diagrams.py part2

# 4. every check, the build, and the copy to serve (--qa-facts needs paths.output to exist)
mkdir -p /tmp/secpins-out && rm -rf /tmp/secpins-qa
node web-app/scripts/publish.ts --dry-run --serve-copy /tmp/secpins-qa
node web-app/scripts/publish.ts --qa-facts

# 5. serve it, from its own folder and port
python3 -I -m http.server 8765 --bind 127.0.0.1 --directory /tmp/secpins-qa
# open http://127.0.0.1:8765/SecPins_Fixture.html
```

After a change to the template, step 2 copies the new app; to keep the
project, copy the template's `web-app` over the project's instead (every file
but `node_modules`, which stays a link) and repeat step 4.

Step 4 ends with `dry run: every check passed` and a `serve copy ... sha256`
line equal to the `build ... sha256` line. check-content prints two pin
warnings on purpose: FP5 for `#fx-short` (a stretch shorter than the bands)
and FP7 (12 stretches in `part1.md`, more than 8); the rest of its warnings
are the explanation standard's, on the filler.

## What each section exercises

`--qa-facts` prints:

```text
qa    section pins: 9 figures, 14 writer stretches, 0 auto-ref stretches, 0 auto-trailing stretches, 65/93 body blocks covered (69.9%).
qa    <ownpin> fx-a under #fx-own (figure in its own section); <farpin> fx-a under #fx-far (figure from an earlier section); <adjpins> #fx-adj-1 (fx-c) then #fx-adj-2 (fx-d); <chain> #fx-chain-1 and #fx-chain-2 (fx-c); other part: fx-a under #fy-cross
```

| Heading id | Content | Exercises |
| :- | :- | :- |
| `fx-gallery` | `fx-c`, `fx-d`, `fx-e`, `fx-t` with notes, no marker | figures that later sections keep from afar; the "no marker" state |
| `fx-own` | `## ... {pin:fx-a}`, two blocks, `fx-a`, ten blocks | the heading form with its own figure: nothing above the figure, the hand over (the stretch is read from the figure's top, so the inline copy's 60 and 85 percent decide, check 105), leaving at the next heading and coming back 30px inside it (check 99) |
| `fx-lone` | `fx-b`, a lone `{pin:fx-b}`, four blocks, `{pin:none}`, four blocks | the lone form directly under its figure (the same hand over as `fx-own`) and an early end |
| `fx-far` | `## ... {pin:fx-a}`, nine blocks, the first names `{{fig:fx-a}}` | a figure from an earlier section; the panel opening with Slides off |
| `fx-adj-1`, `fx-adj-2` | two `###` in a row under `fx-adj`, `{pin:fx-c}` and `{pin:fx-d}` | a swap with no moment of none |
| `fx-nest` | `## ... {pin:fx-a}` with `fx-nest-1` (no marker), `fx-nest-2 {pin:fx-e}`, `fx-nest-3 {pin:none}`, `fx-nest-4` (no marker) | innermost wins, none, the outer pin applying again (fx-a, fx-e, none, fx-a) |
| `fx-chain-1`, `fx-chain-2` | two `##` in a row, both `{pin:fx-c}` | a chain: no break at the boundary, Hide holds across it |
| `fx-short` | a lone `{pin:fx-d}` above one short block, then `{pin:none}` | a stretch shorter than the bands (FP5); the page must not flicker |
| `fx-num` | `fx-w`, then `{pin:fx-w}` above a `:::steps` card, a `:::question` with a long `:::solution`, one block | a numerical worked against one wide strip; a solution closed and open |
| `fx-rev` | `## Quick Revision ... {slides:none}` with one recap | the page end of part 1 without a stretch |
| `fy-cross` | `## ... {pin:fx-a}` in part 2 (lecture L2) | a figure of another part and lecture: the pane's chip reads L1 |
| `fy-plain-a`, `fy-plain-b` | `fy-a` and `fy-b`, no marker | plain sections |
| `fy-last` | `## ... {pin:fy-b}`, four blocks, the last content of the page | the page bottom rule (the reading line at least the top of the last block) |
