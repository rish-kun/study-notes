# Responses to the three reviews of `PROPOSAL.md`

One row per review point. **Accepted** means the proposal now does what the reviewer asked. **Changed** means the point was taken in another form. **Rejected** means it was not taken, with the reason. Where a row says **checked**, I tested the reviewer's claim myself on the working tree of 2026-12-09 (scripts over the 19 part files, the page's own `parser.ts` run on small probes, and the files named). Section numbers are those of the revised `PROPOSAL.md`.

Totals: 110 rows (27 Sol 1, 39 Sol 2, 44 Neon). 97 accepted, 8 changed, 1 accepted in one half and changed in the other, 3 rejected, 1 needing no change. Every blocker Sol 1 named is fixed; the reviewers were wrong or out of date on three claims, listed at the end.

## 1. Sol 1 (engineering), `REVIEW-SOL1.md`

| # | Point | Result | What changed, or why not |
| -: | :- | :- | :- |
| S1.1 | The boundary with the old parser: the generated config must be a loadable module, relative paths resolve from its folder, `loadProject()` caches, build each page in its own process from a copied tree in today's layout, prove links before using them | Accepted | **Checked** in `project-env.ts` (lines 119, 155). New section 6.2; the staging folder is `.cache/build/<page>/` in today's layout, a copy |
| S1.2 | The id grammar refuses existing parts: 23 figure and anchor pairs share a name on page A, 24 on page B | Accepted | **Checked:** 22 headings and 1 box on A, 24 headings on B, 47 in all. Rule 4 of section 3.1 is now two namespaces, anchors and figures, each unique in the course. The figure id moved out of `{#...}` to the word after the block name, so the two can never be confused |
| S1.3 | All 65 widget placements have no anchor; adding one on lowering shifts the later `bN` reading position ids | Accepted | **Checked:** 32 and 33 placements, none with `{#...}`; `content.ts` line 428 (the review says 418). An anchor on a widget is optional and the converter never adds one (sections 3.3, 6.3) |
| S1.4 | The model needs source spans and the original text; inherited slides apart from `none`; records, `from`, role and slots in the model; link once per page with a separate course index; widget targeting must copy the link layer's "nearest after the link", not only `resolveHref` | Accepted | Section 6 table and 6.1. **Checked:** `LinkLayer.tsx` line 141 picks the nearest following candidate; section 3.4 now describes that |
| S1.5 | Spell out lowering for every construct; an opener's `slides=` must become a lone marker before the pair; define escapes and what is literal; keep graphs behind a feature gate | Accepted | **Checked** with the parser: a marker on a question opener leaves the question with no slide set (`parser.ts` line 1031), and `:::graph` becomes a "Note" box. New section 6.3 (the lowering table), 3.5 (edge cases), and `"graphs": false` with `feature/graphs-off` in 3.3 |
| S1.6 | Keep the schema small; say which rules the exported JSON Schema carries; define the JSON reader's contract (duplicate keys, numbers, nesting) and test it against the native parser | Accepted | Section 6.4; duplicate keys are an error in 3.10 |
| S1.7 | Proof 1: compare both parsers before linking and the full linked data after, with field presence and array order | Accepted | Proof 2 of section 8.2 |
| S1.8 | Proof 2: equal id sets miss a reassignment; compare ordered bindings, the unnamed position ids, widget ids with presets, the shared course keys, and test restoring saved state | Accepted | Proof 3. **Checked:** the shared keys are `<course id>:course-prefs` and `:course-deck` (`courseCore.ts` lines 45, 47). `gen/published/<page>.json` now holds bindings, seeded from the baseline |
| S1.9 | Proof 3: anchor the comparisons to the published files; the four `####` lines are embedded as they are; two new builds can agree and both differ from the release; decide before republishing different bytes | Accepted | **Checked:** the two published hashes equal `docs/subjects.json`, and the published page A holds the four `####` lines. New proof 0 (baseline), proof 1 (emitted Markdown equal byte for byte except listed lines), proof 4 (page bytes equal outside the listed lines). Republishing is decision D8 |
| S1.10 | Proof 4: compare collections with repeats, uncapped, with a narrow list of exceptions; the conflicts table cannot hold the real entries (several slides on one side, a textbook side, two entries called `c1`) | Accepted | **Checked** in both `conflicts.json` files. Proof 5; `:::conflicts` redesigned in section 3.7 with a `Sources` column, prose A and B, and ids written `<page>:c1` |
| S1.11 | Proof 5: both the local and the site route; each page keeps its own caps, packs, links and site entry; one shared output folder would overwrite the per page index files | Accepted | **Checked:** caps 22 and 17 MB, slide budgets 10.1 and 9.0, page B's `refs` and `continues`, and each project has its own `index.json`, `notes.json`, `dark.json`. Proof 6; per page fields in 3.10; `gen/<page>/` in section 2 |
| S1.12 | Phase 0: the wrapper works; repeat the probe on the CI pin; keep a direct Node entry point in `skill/` because the release zip has no `subjects/` | Accepted | **Checked:** `release.ts` line 88 archives `HEAD:skill`. Stage 0 is `node <skill>/cli/notes.ts doctor`, which writes the two shim files. The probe on the CI pin already exists: see "Where a reviewer was wrong" |
| S1.13 | Pin the compiler and app release per course | Changed | The skill version of each publish is recorded in the build stamp and in `gen/published/<page>.json`, and `doctor` says when it has moved. A copy pinned inside each course is the per project code copy that pain point 9 removes; the old release zip stays downloadable for an exact rebuild (6.5) |
| S1.14 | Split phases 1 to 3; build one vertical slice first; the 4,000 line estimate is for a narrower design | Accepted | Phases 1, 2 and 4 of section 8.3; section 6.5 says what the estimate leaves out |
| S1.15 | Move the CI adapter ahead of the cutover: find a subject by either file, trigger on the compiler paths, a verify only mode, enforce the QA hash, check both pages before either site entry, keep the old route until a rollback is tested | Accepted | **Checked:** `site-build.ts` line 43 and line 72 need `notes.config.ts`; `publish.ts` lines 428 to 434 only warn on a QA mismatch. New phase 3; the CI route in section 5.1 |
| S1.16 | Separate cutovers for the app, the sources and the folders; keep the old decoder for outside projects; the Operating Systems merge needs its own decision | Accepted | Phases 6 and 7 are separate; the app cutover is a step of phase 1. New decision D9 keeps the old route |
| S1.17 | The app copies: a fresh diff of the three `src` trees is zero | Accepted | **Checked:** 0 files differ; my first revision's "47 files" was out of date. Sections 1 and 8.3 corrected; risk 7 notes the template's changes are not committed |
| S1.18 | Freeze the inputs and state the scope of determinism; test macOS against Linux before promising it; adding `exports` to an approved plan changes its bytes | Accepted | Section 6.5. `exports` and `must` moved to `course.json`; no tool writes to `plan.json` after approval, and `gen/plan.approved.json` is the snapshot |
| S1.19 | Keep the migrated assets and delay caches; the dark stamp is count and total bytes; batch TeX against one run per figure; KaTeX cache keys need the mode and options | Accepted | **Checked:** `slide-dark.ts` line 716; `extract_diagrams.py` compiles a part in one document. Section 4 (dark row, maths row), 3.8, section 6 table |
| S1.20 | Separate checking, generating and publishing; per part outputs and atomic writes; say what the outline defers; keep approval, hand in and QA as three distinct statements | Accepted | New section 5.4; `figures` is its own command; sections 3.6 and 5.3 |
| S1.21 | Diagnostics as an interface: versioned output, full counts, spans with start and end, a fix only when the tool can decide it | Accepted | Section 5.5 |
| S1.22 | Required tests: hand written fixtures for escapes and boundaries, both frozen corpora, interrupted writes, concurrent part checks, a CI checkout with no decks, a local and CI hash mismatch, cache corruption | Changed | Taken as the test list of phase 4, with the four registry fixtures named in 5.3. The cache corruption test waits until a cache exists, since caches now come after measurement |
| S1.23 | Summary change 1: typed namespaces and a compatibility adapter | Accepted | S1.2, S1.3, S1.1 |
| S1.24 | Summary change 2: the published files as the baseline, explicit equivalence | Accepted | S1.9 |
| S1.25 | Summary change 3: dual CI discovery and per page staging first | Accepted | S1.15, S1.11 |
| S1.26 | Summary change 4: one vertical slice with the existing renderer and checker | Accepted | S1.14 |
| S1.27 | Summary change 5: snapshot based generation and release with content hashes | Accepted | Section 5.3: `publish` copies the bytes the build stamp names |

## 2. Sol 2 (workflow), `REVIEW-SOL2.md`

| # | Point | Result | What changed, or why not |
| -: | :- | :- | :- |
| W1 | A course can pass the final checks with the outline, the slide inspection or the writer's final pass skipped; gates only verify the resulting files | Accepted | The central change. Section 5.3: every stage writes a stamp, `publish` verifies the whole chain, and the three gaps are each closed by a file |
| W2 | Stages 0 to 3: `status` is first even on a fresh computer | Accepted | Stage 0 is `doctor` by its direct path; `SKILL.md` step 1 |
| W3 | The orchestrator can pass the current hash to `init` without asking; needs an approval record tied to the plan hash | Accepted | `plan --approve <sha> --answer "..."` writes the plan stamp and the snapshot; `init` needs it. Section 5.3 states the limit: the tool records the answer, it cannot prove you gave it |
| W4 | Intake's recommended precedence differs from today's `SKILL.md` | Rejected | **Checked:** `SKILL.md` line 40, `COURSE_INTAKE.md` line 161 and `intake.ts` line 1381 all recommend `slides-unless-notes-fuller`. I found no difference to fix. The stage 2 help states it once (7.2) |
| W5 | Re-approval after a change of scope: show the difference, invalidate what it touches, do not overwrite prose | Accepted | "Changes after the fact" in section 5.1 |
| W6 | Stage 4: the brief is generated before titles and dark data exist; a clean stamp can sit beside an unread contact sheet; no route after a deck changes; no "dark off" state | Accepted | The brief is written at the end of stage 4. Every flagged slide needs a disposition, even `ok`. The slides stamp binds each deck's sha256. `slides.dark` may be `false` |
| W7 | Stage 5: a writer can write the part first and run the outline later; record a structural hash and recheck changes | Accepted | The outline passes only on a skeleton, and `check <part>` needs its stamp. A later change of structure is reported in the part report (3.6, 5.3) |
| W8 | Stage 5: who owns a unit's coverage when it spans parts; which rules wait for prose; how a figure or graph slot passes | Accepted | Section 3.6: each obligation is assigned to a part by the plan's ranges and stage 7 checks the sum; the list of what is legal in a skeleton and what waits for stage 6 |
| W9 | Stages 6 and 7: zero errors can sit beside unanswered `read` items and a missing report; require a hand in tied to the current part | Accepted | `pnpm notes handin <part>` and the hand in stamp (5.3) |
| W10 | A disposition for each outstanding `read` item | Changed | One line per rule that has open items, never one per item. Per item bookkeeping would make a long explanation cost more to hand in than a short one, which is the pressure the writer's review warns against |
| W11 | Derive question obligations and verification targets from the plan; give each remaining field an owner and a default | Changed | `must` per part is in `course.json`; the figure and question minimums stay fields with the orchestrator as owner. A fabricated coverage claim cannot be caught by a tool (risk 3) |
| W12 | Planned widget ids alone do not let a writer check preset keys | Accepted | `widgets.planned` maps an id to its promised keys and values; the brief prints them and the check uses them (3.10) |
| W13 | `pending` should cover only what a part declared | Accepted | The level's meaning in section 5.2 |
| W14 | Several writers can race on a shared figure index | Accepted | One index file per part, written and then renamed (sections 2, 3.8) |
| W15 | Stages 8 to 10: a build can lack a QA statement; a local only course has no push; CI only warns; pages published one by one can mix versions; `site ok` says nothing of a failed push | Accepted | One manifest for the page set; `publish` promotes the set or nothing; three named routes, with "published", "on the site" and "pushed" shown apart (5.1) |
| W16 | Writer routing: recovery when a thread is gone; who owns slide, lecture and page titles, site summaries, widget strings | Accepted | A recovery line in 5.1. Titles the deck gives are generated; a made up slide title is the writer's, in the new `:::titles` record; page and lecture titles come from the plan you approve (3.7) |
| W17 | Section pins: restricting a lone line to flow content removes the legal case of a pin starting at a question | Accepted | **Checked:** `pin-markers.ts` allows a lone pin line between any two top level blocks, and the parser pins the question. A lone line is legal before any block; `fmt` moves nothing (3.2). Fixtures in the section 4 row |
| W18 | Dark slides and themes: a disabled state, the full list of looks, the course default apart from the reader's choice | Accepted | **Checked** in `projects/types.ts` lines 211 and 212: `false`, or `match` plus seven looks. Section 3.10 |
| W19 | Ask AI: the selection start in three views, no notes page keys, the title rules, prefix reservation at plan, scaffold and site, the built file allowed two destinations | Accepted | Fixtures in the Ask AI row of section 4; the reserved prefix is refused at `plan`, `init` and `site` |
| W20 | Ask AI: the shared home page settings contract and the standard prompt for saved files | Changed | These belong to the Ask AI build and are in its own spec. The format adds no content for them, so the proposal names the fixtures it needs and does not repeat that spec |
| W21 | Graphs: give each warning rule an outcome; own graphs outside the figure minimum; the hand in accounts for charts kept as TikZ; a build with no graph ships no renderer; G18 is gone | Accepted | The graphs row of section 4 |
| W22 | Subject icons and site: the same badge on every page; the full site contract; one field for a title with an override only when it differs on purpose | Accepted | Section 3.10 and the icon and site rows |
| W23 | Setup, update check and release need concrete entry points: the launcher made at first setup, the daily cached check, continuing offline, rereading after an update, a repair instruction for a missing tool | Accepted | The `doctor` row of section 4 and `SKILL.md` step 1. Course publish and skill release stay two things: `release.ts` is unchanged |
| W24 | Duplication 1: the syntax is stated in the schema, the help and the old dialect | Accepted | The card, the rules and the help are printed from the schema; the lowering table has fixtures (6.3, 6.4) |
| W25 | Duplication 2: `plan.pages` and `course.pages` both own titles; `setup.json` and `local.json` both hold an output folder | Accepted | Section 3.10: titles from the plan, `site.title` only as an override; `setup.json` is the default and `local.json` the override |
| W26 | Duplication 3: a graph's `from` and the slide run say different things; keep both | Accepted | Both kept. The question attribute is now `source`, so the word `from` has one meaning |
| W27 | List the left out fields as carried, derived or retired: `sourceBudgetMB`, `exactFigures`, the merge path; add a plan fixture with notes, sheets and a split unit | Accepted | **Checked** in `types.ts` (lines 124, 203, 228). `limits.sourceMB` and `exactFigures` are carried; the merge fields stay on the old route (D9); the fixture course is named at the end of section 4 |
| W28 | Reading cost: the estimates; cap `status` and help output; print the stage table and the help from one registry; log the bytes on the pilot | Accepted | Section 7.3 uses Sol 2's figures and says they are a budget. The log line records bytes printed (5.3) |
| W29 | D1: one folder, after the proofs, both pages promoted from one manifest | Accepted | D1; phase 7 |
| W30 | D2: adopt the group; keep the legal pin positions; test old against new scope | Accepted | D2; W17 |
| W31 | D3: require the same file outline for new parts; a fingerprint; seed the evidence for published parts with the converter | Accepted | D3; stamps marked `migrated` (8.1) |
| W32 | D4: a separate change owned by the writers | Accepted | D4 |
| W33 | D5: keep for migration, compare a declared only mode on the pilot | Accepted | D5; the list comes from `migrate`, which is sooner than the pilot |
| W34 | D6: compiler beside themes and Ask AI; themes first, Ask AI second, graphs last | Accepted | D6 |
| W35 | Change 1: a stage registry drives the CLI, status and help, with failing cases | Accepted | Sections 5.1, 5.3 (four fixtures), 6.4 |
| W36 | Change 2: the hand in as a content hash receipt | Accepted | W9 |
| W37 | Change 3: a feature contract matrix with a few fixtures | Accepted | Section 4 rows and the fixture course |
| W38 | Change 4: one immutable page set manifest for local and CI | Accepted | The build stamp (5.3) and the CI route (5.1) |
| W39 | Change 5: pilot two contrasting parts from intake to publish, comparing old and new guidance | Changed | Decision D10. Recommended: the slice, then one fixture course end to end with one real part. Sol 2's version is the stronger measurement and costs a second full part and a second writing of each; it is the stated alternative |

## 3. Neon (the writer), `REVIEW-NEON.md`

| # | Point | Result | What changed, or why not |
| -: | :- | :- | :- |
| N1 | `#id` first is a needless hard error | Accepted | `#id` anywhere in the group; `fmt` prints it first (3.1 rule 3) |
| N2 | Writers will mix `=` and `:` (`{slides:L7-9}`, `{{slide=L7-9}}`) | Accepted | The two slips get a fix the tool can apply (`fmt --fix`). The reference forms themselves stay, because `#slide:` and `{{fig:}}` are today's forms |
| N3 | `slides=` on an opener looks block scoped but was sticky | Accepted | On an opener it covers the block and its partner only (3.2). **Checked:** of the 115 lone markers before a block today, 97 are followed by a new marker or a heading, so the two readings agree there; the other 18 keep their lone line in the migration |
| N4 | `topics=` inheritance is not stated | Accepted | A heading's `topics=` covers its subsections (3.2). The converter still writes it on exactly the headings `topics.json` names |
| N5 | `:::diagram {#id}` against `:::widget id {...}`; is `#inst` required | Accepted | Both now take their name as the word after the block name; a widget's anchor is optional (3.3) |
| N6 | `#` in one record's id column and not in the others | Changed | Bare ids are the documented form in every record; a leading `#` is also accepted and nothing rewrites it, because the terms table is passed to the page as written and must stay byte equal (3.7) |
| N7 | A fixed order of the records is a memory test | Accepted | Any order after the last chapter |
| N8 | Fixed headers and closed kinds: wrong header words; no kind for a divider slide; no release for drops | Accepted | A wrong header gets a fix line; `divider` added to skips; `other` with a ten word note added to drops |
| N9 | `:::conflicts`: a side may be a textbook fact or a sheet problem; `Id` and `Follows` are not defined | Accepted | **Checked** against the real entries. Section 3.7 |
| N10 | A `|` inside a cell breaks the row | Accepted | **Checked:** `splitRow` skips code and maths spans and reads `\|` as a bar. Written down in 3.5 |
| N11 | Bare `{{todo}}` repeats and exact match edits collide | Accepted | The text is required and unique in the file; the scaffold numbers its slots (3.4) |
| N12 | What is legal at stage 5 for a solution, a graph, a diagram, a lone slide line | Accepted | The list in section 3.6 |
| N13 | `from=` means two things (a sheet problem on a question, a slide in a graph) | Accepted | The question attribute is `source=` |
| N14 | Lettered parts and several sheet items in one question | Accepted | `source=T4.3a`, `source=T4.3,T4.4` (3.2) |
| N15 | A writer may still type the "From Tutorial" line or `**Q1 ...**` | Accepted | The card lists what not to type (6.4) |
| N16 | Blockquotes are used and not in the grammar | Accepted | **Checked:** 9 lines, and today's parser prints the `>` as text. Section 3.5; decision D7 |
| N17 | One line `$$...$$` | Accepted | **Checked:** 10 uses, parsed as a maths block. Legal (3.5) |
| N18 | Titleless `:::question` and `:::recap`; the error must say to move the title | Accepted | **Checked:** 16 and 2. The fix line moves the bold lead; the converter lists the 18 (3.3) |
| N19 | A list directly after a paragraph | Accepted | **Checked:** 85 uses, parsed as paragraph and list. Legal (3.5) |
| N20 | `{{slide:}}` in a block title | Accepted | Legal in a block title, an error in a heading (3.4) |
| N21 | `(a)-(b)` with a hyphen | No change needed | A single hyphen is legal; noted only |
| N22 | Slide coverage at stage 5 may push writers to cut a section into small pieces | Accepted | A lone slide line before a slot is legal, and a heading range (M2) is a `read` item, not an error (3.2, 3.6, 5.2) |
| N23 | With the warning level gone, any length or style rule made an error will push writers to cut explanation | Accepted | Section 5.2: class `prose` can only be `read`, held by a registry test; a table gives the fate of every warning I could list. This is also your instruction |
| N24 | The outline costs context before a long draft | Accepted | The outline is a skeleton only (3.6) |
| N25 | Hide rows are 42 percent of the terms rows and discourage bold | Changed | **Checked:** 254 of 598, 50 in part 3. Decision D5 keeps the cards through the migration and decides from a printed list right after. Neon's own wish, declared cards only straight after the proofs, is the stated alternative |
| N26 | The card needs examples, not only tables | Accepted | Section 6.4 |
| N27 | Retiring `CONTENT_FORMAT.md` drops the colour to hue table; colour errors must name the replacement | Accepted | The table is on the card, printed from `preamble.tex` (3.8) |
| N28 | Line numbers for TeX errors, graph JSON errors and the writing checks must be source lines | Accepted | Sections 3.8 and 5.5 |
| N29 | Full size PNGs per figure beside the contact sheet | Accepted | `pnpm notes figures` writes and prints them (3.8) |
| N30 | Maths: text inside `$$` is opaque; the rule for `$` as a character | Accepted | Section 3.5. I did not test the escape for a literal dollar; the card takes the list from the parser |
| N31 | Numericals: do mixed lettered solutions pass S1; `PROPOSAL-B.md` line 470 shows an `:::example` without labels | Accepted | **Checked** in `MECHANICAL_CHECKS.md`: S1 has a lettered form and applies to every `:::example`. No rule change; section 3.9 warns against that example |
| N32 | Tables: empty cells; trace marks on the card or removed | Accepted | Empty cells legal; one trace mark example on the card (3.5) |
| N33 | Code: `--`, `:::`, `$` inside fences; the language tag | Accepted | Nothing inside a fence is parsed; the tag is free (3.5) |
| N34 | Code: support fences of four backticks | Rejected | **Checked** with the parser: a fence opened by four backticks is closed by the first line of three, so the app cannot hold such a listing today. Allowing it in the source would break the page. The check refuses it with that message until the app changes (3.5) |
| N35 | TikZ: is `fill=white` legal | Accepted | **Checked:** `white` is used 101 times and is the only colour outside the preamble. Allowed (3.8) |
| N36 | Widgets: preset keys may collide with reserved attribute names | Accepted | A pack may not name a key `slides`, `pin`, `topics`, `role`, `source` or `layout` (3.2) |
| N37 | Widgets: the brief must print planned widgets' keys | Accepted | `widgets.planned` (3.10) |
| N38 | Widgets: let a `#try:` link name one placement | Rejected | It needs a new kind of link in the app, which this design leaves unchanged. The failure it guards against is covered: every `#try:` link is resolved at compile time, listed with the placement it opens, and refused when that is in another part (3.4). Worth doing with the next app change |
| N39 | Graphs: a slot in place of the fence at stage 5; `slides=` against `"from"`; a full example on the card; the report lists own graph ids | Accepted | Sections 3.6, 6.4 and the graphs row |
| N40 | Top change 1: block scope, `#id` anywhere, `topics=` inheritance | Accepted | N1, N3, N4 |
| N41 | Top change 2: skeleton rules for stage 5 and labelled slots | Accepted | N11, N12 |
| N42 | Top change 3: remove the inconsistencies in blocks and records | Accepted | N5 to N9, N13 |
| N43 | Top change 4: close the Markdown edge cases; no prose rule may block | Accepted | N16 to N19, N23 |
| N44 | Top change 5: an example driven card with the colour table; retire automatic term cards right after migration | Accepted, and Changed for the second half | N26, N27; the term cards are D5 (N25) |

## 4. Where a reviewer was wrong or out of date

| Claim | Evidence | Effect |
| :- | :- | :- |
| Sol 1: "The installed pnpm 12.26.0" | `pnpm --version` on this computer prints `11.18.0`, the version the workflow pins (`build-site.yml` line 51). Sol 1's probe ran somewhere else | None on the design. The probe Sol 1 asks to repeat on the CI pin is the one my first revision ran. Both versions now agree that `verifyDepsBeforeRun: false` stops the install |
| Sol 1: the anchor counter is at `content.ts` line 418 | It is line 428 | A line reference only; the finding itself is right |
| Sol 2: intake's recommended precedence differs from `SKILL.md` | All three places recommend `slides-unless-notes-fuller` (W4) | Not acted on |

And where my own first revision was wrong, found through the reviews:

| My claim | Evidence | Fixed in |
| :- | :- | :- |
| "47 files of `src/` differ between the template and comparc-a" | 0 differ today (S1.17) | Sections 1, 8.3 |
| One id space for everything | 47 real names are in two spaces (S1.2) | Section 3.1 |
| A lone attribute line only before flow content | A pin may start at a question today (W17) | Section 3.2 |
| The example heading `slides=L2-2..3` | A heading with a range is rule M2 | Sections 3.2, 3.9 |
| Conflict cells start with a slide key | Page B's entry has a textbook side (S1.10) | Section 3.7 |
| `tikz/colour`: preamble colours only | `white`, 101 uses (N35) | Section 3.8 |
| "A stored passed can go stale; a rerun cannot", so only six stamps | A rerun cannot show that a stage happened (W1) | Section 5.3 |
| `UI_DECISIONS.md` 26.7 KB and `UI_ACCEPTANCE.md` 48.1 KB | 35.1 and 64.3 KB today | Section 7.2 |
