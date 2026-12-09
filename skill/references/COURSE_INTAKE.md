# Course intake: from a course folder to an approved course plan

The orchestrator's reference for step 1 of `SKILL.md`, and for the rules the course plan adds to the later steps. The user's purpose: "I will point it to the lecture or the syllabus of the course, give it all the lecture and the notes files which are given in the lectures, and then ask it to make notes based on that, so that it can be a place where I can study from."

Tools: `scripts/intake.ts` (inventory, plan check and render), `scripts/new-project.ts --plan --page` (scaffold one page from the plan), the rules CP0 to CP7, S9 and P5 in `template/web-app/scripts/check-content.ts` and `slide-audit.ts`, the viewer's source pages. The survey of six real course folders behind every threshold here, with the first design, is in the development kit (`notes-kit/specs/COURSE_INTAKE-survey.md`; `notes-kit/specs/COURSE_INTAKE.md` is an earlier copy of this file); the inventory's acceptance tests are `notes-kit/fixtures/intake-acceptance.ts`.

**Where files go.** Every working file lives under the study-notes repo (`~/Coding/study-notes`), mainly `subjects/<slug>`, or under scratch `/tmp/<project>-*`; never in OneDrive or another cloud storage folder, and never in the course folder. That covers the intake output, `course-plan.json` and `COURSE_PLAN.md` (in `<repo>/subjects/<course>-plan/`), the projects, drafts, reports, slide renders, briefs and the writers' working folders. The course folder (often under OneDrive) is read only. The only file written to OneDrive is the final published HTML, which `publish.ts` writes to the output folder the user picks. `intake.ts` (its `--out`, and `COURSE_PLAN.md` beside the plan) and `new-project.ts` (`--out`, `--sync`) refuse a path whose real path is inside OneDrive or `~/Library/CloudStorage/`; `--output-dir` may be there.

## 0. The design in one page

1. **Inventory first, questions second.** A script lists every file with measured evidence and a guessed role. The orchestrator asks the user only what the folder cannot answer.
2. **Nine roles.** Syllabus or handout, slide deck, instructor notes, textbook or reference, practice or tutorial sheet, lab sheet, past paper, revision notes, irrelevant. The role decides what the file is used for: coverage, questions, weighting, reference, or nothing.
3. **The unit follows the deck.** A unit is what the page calls a lecture: one deck in the side panel, one or more part files, one entry in the contents. Syllabus topics are attached to units; the syllabus never forces a deck to be cut. A unit's deck may be composed from several files or page ranges (`new-project.ts` uses `pdfseparate` and `pdfunite` into the project's `decks/`, never beside the originals).
4. **One plan, approved once.** `course-plan.json` (for the scripts) and `COURSE_PLAN.md` (for the user). `new-project.ts --plan --page` scaffolds one output page from it.
5. **Three things must be covered and explained:** every syllabus topic in scope, every slide point, every instructor-notes point. Slides and notes pages both use slide keys and markers, so the per-slide rules cover both. Syllabus topics get a topic matrix.
6. **Only two kinds of page image go into the HTML:** unit decks (side panel) and instructor notes pages (opened from a source link in the large view). Sheets, papers and the textbook are cited in words.
7. **Sheet problems become questions** with the sheet named, the data unchanged and a solution written from zero under the explanation standard. A sheet's own answer is used only as the known value of a check.

Things a naive "one deck per lecture" reading gets wrong, all seen in real folders: file names lie (an OS "Tutorial 6" teaches new material on slides; a "Practice Sheet" is a 37 page lab sheet); lecture numbers overlap or are missing ("Lec 10-12", "Lec 12-13", "Lec 13"); several decks serve one lecture; a portrait page with `Page rot: 90` is a landscape slide; the same file sits in three folders under three names; `.pptx` and `.docx` have no PDF twin; generated material (build folders, n-up reprints, merged decks, earlier revision notes) is mixed in; most folders have no handout.

## 1. Intake procedure for the orchestrator

Step 1 of `SKILL.md`. Gate at the end: the user has approved `COURSE_PLAN.md`.

### 1.1 Inventory (no questions yet)

Run `node <skill>/scripts/intake.ts inventory "<course folder>" --out /tmp/<name>-intake [--estimate]`. Given one or more files instead of a folder (`inventory "Lec 6.pdf"`, or a list), it reads exactly those and says in "Needs a decision" that no sibling was scanned. With only a syllabus and no teaching material, it asks which sources teach each unit. It reads only (pdfinfo, pdftotext, unzip; `--estimate` also renders two pages per deck into /tmp to measure KB per page), takes about 15 s on a 170 file course, and writes `inventory.json` and `INVENTORY.md`. `INVENTORY.md` opens with "Needs a decision" (low confidence files, office files with no PDF twin, lecture numbers claimed twice or missing, unnumbered decks, same-content copies, earlier revision material, no syllabus), then totals per role and top folder, the numbering of the lecture decks, one table per role with the evidence of each guess, duplicates, skipped folders, and the first lines of pages 1 to 3 of every deck, notes file, handout and doubtful file. It never decides. Then look at what the numbers cannot settle:

- every file the script marks low confidence: read `pdftotext -l 3` and render one page (`pdftoppm -r 60 -png -f 2 -l 2`) into `/tmp`;
- the handout, in full;
- the title slide and the agenda or outline slide of each deck (the script prints the first lines of pages 1 to 3);
- one middle page of each instructor notes file and each sheet.

### 1.2 Roles, evidence and what each role is used for

The script proposes; the orchestrator decides. Evidence is listed strongest first. Thresholds are the ones the survey supports.

| Role | Evidence | Used for |
| :- | :- | :- |
| **Syllabus or handout** | 1 to 8 portrait pages; the words "Course Handout", "Course No", "Course Plan", "Evaluation Scheme", "Textbooks"; a table with lecture numbers; file name has "handout" or the course code | Scope, order, unit names, weight, textbook chapters per topic, exam components. Never rendered. |
| **Slide deck** | Landscape page after rotation (width over height at least 1.2); median text under 900 characters a page; 8 pages or more; Creator PowerPoint, Keynote, Beamer or Impress; a title slide | The deck of a unit: side panel, slide keys, per-slide coverage. |
| **Instructor notes** | Portrait page; 1200 characters a page or more; numbered headings; a running head naming the course or module; same number as a deck ("module 3.pdf" and "module 3 - notes.pdf"); the instructor's name on page 1 | Coverage, on a par with the slides. Page images reachable from source links. |
| **Textbook or reference** | Over 150 pages; a contents page, ISBN or publisher in the first 15 pages; often a scan (one image a page, tens of MB); a file name that is an archive id. Articles and papers (two columns, an abstract) are the short form | Reference. Only the chapters the syllabus cites, as extracted text for the writers. Cited in words. No coverage duty, except where it is the only source of a syllabus topic (1.4). |
| **Practice or tutorial sheet** | "Tutorial", "Practice", "Problems", "Assignment" in the title; lines starting "Question 1", "Q1", "1."; portrait and short, or a landscape deck whose outline is problems, answer key, solutions | Question source (section 5). Feeds the units whose topics it exercises. |
| **Lab sheet** | "Lab Sheet", "Learning Objectives", "TASK 1", "Prerequisites", shell or tool commands, screenshots; Creator Word | Reference by default. A unit of its own only when the user says the lab is examined. |
| **Past paper** | "Examination", "Quiz", "Mid-Semester", "Maximum Marks", "Duration", marks in brackets, a date; 1 to 10 portrait pages | Weighting and question kinds (section 5); its questions may be used as questions when the user agrees. |
| **Revision notes** | "Revision", "Summary", "Cheat sheet", "Booklet"; long portrait document; sits beside `BRIEF.md`, `build/`, `AGENTS.md`, or was produced by an earlier run of this or another skill | Nothing by default: not a source of facts, no coverage duty. The user may offer one as a model of style for the writers. |
| **Irrelevant** | Anything under `build/`, `node_modules`, `web-app`, `web-content`, or a folder holding `notes.config.ts`; n-up reprints and merged decks; templates; binaries; byte-identical duplicates (the copy in the most structured folder is kept); media | Listed in the inventory with the reason, then ignored. |

Rules for hard cases:

- **A "tutorial" that is a deck which teaches** (OS tutorials, cloud-computing practice-session slides): role slide deck, tagged `tutorial`. It becomes a unit of its own or is appended to the deck of the unit it supports (section 2.3). Ask which (question 2 below).
- **A deck of problems** (cloud-computing "Practice Problems"): role practice sheet, whatever its page shape.
- **Same content, different bytes** (review 2, H2): candidates have the same page count and the same text on pages 1 to 3. A candidate is set aside as a copy only when every page matches: the text of every page, and a small greyscale picture of every page (96 x 72, compared with a tolerance for anti-aliasing; verification review N3). Then one is kept (prefer the one whose name carries the lecture or module number) and the other is listed as a duplicate. Anything less (a later page differs, over 250 pages, pages that cannot be rendered) is a **possible duplicate**: both stay in scope and "Needs a decision" asks the user, naming the pages that differ. Text that matches on every page with a picture that differs is flagged **"same text, figures may differ"** (a re-issued deck with a corrected diagram): look at the named pages before answering; it is never set aside on its own.
- **`.pptx` and `.docx`:** when a PDF with the same stem sits beside it, the PDF is used. A PDF with only the same slide count is a possible twin: the user is asked, and until then the office file needs a PDF export. With no PDF twin the file is listed as "needs a PDF export by the user" (PowerPoint or Word, File, Export). The skill never converts office files itself: LibreOffice is not allowed.
- **`.zip`:** never unpacked into the course folder. The script lists the archive's entries (`unzip -l`); the orchestrator unpacks into `/tmp` only when an entry is needed.
- **Code folders** that the instructor notes cite (PPL `code/c/switchfall.c`): reference for the writers, listed per unit.

### 1.3 What to infer and what to ask

Inferred, never asked: subject and course code (handout, or the title slides); the unit word (Lecture, Module, Week: the word the decks use); unit titles (handout module names, else title slides); order (handout, else numbers in file names); page counts, aspect and render size; which notes file pairs with which deck; duplicates; the size estimate.

Asked through the question tool, recommended option first, in two calls. Each question names the files it is about, because the user sees only the dialog.

**Call 1, after the inventory:**

1. **Scope.** "Which exam is this page for?" Options from the handout's evaluation scheme (for PPL: Comprehensive, whole course (Recommended); Mid-Semester, modules taught before 8 October; one or a few units). Without a handout: whole course (Recommended); a range of lectures.
2. **Doubtful files** (multi-select, only the low-confidence ones, at most four per question): "`OS/tuts/Tutorial 1.pdf` to `Tutorial 10.pdf` are slide decks that teach. Use them as: extra units after their lecture (Recommended); question sources only; leave out."
3. **Earlier notes.** "These look like notes made earlier (list). Ignore them (Recommended); use one as the writers' model of a good explanation; treat as instructor material." The third option makes them instructor notes with full coverage duty, so the recommended answer is to ignore.
4. **Missing material**, only when something is missing: "No handout or syllabus is in the folder. Work from the decks, in file-name order (Recommended); I will add the handout." The same question form covers office files with no PDF twin and lecture numbers with no deck.

**Call 2, with `COURSE_PLAN.md` shown through `send_to_user` or as a file link:**

1. **Approve the plan:** approve (Recommended); change units or order; change scope.
2. **Pages**, only when the estimate is over budget: the split the plan proposes (Recommended, for example "two pages, split at the Mid-Semester"); one page without instructor notes images; another split.
3. **Which source wins when two disagree** (section 3.4): the slides (Recommended, because the instructor presented them last); the instructor notes; ask me each time.
4. **Practice and papers:** use tutorial and practice sheet problems and past paper questions as questions (Recommended); sheets only; neither. Plus "is the lab examined?" when lab sheets exist.

The standing choices in `SKILL.md` ("Who does what", writers, output folder, `node_modules`, the writers' model explanation) are asked only of a new user.

### 1.4 Using the syllabus

From the handout the orchestrator extracts, into the plan:

- **Topics.** One topic per clause of the plan table's "Lecture details" column ("Loops and jumps", "Case statements"), with its module name, lecture numbers and textbook references. Dashes in the handout text are replaced when it is copied (`intake.ts plan` and the scaffold refuse em and en dashes).
- **Order and unit names.** Module names and lecture order. They name the units and order them; where the decks are numbered differently from the handout (PPL decks are "module 0" to "module 11", the handout counts lectures L1 to L26), the unit keeps the deck's number and the plan records the handout's lecture numbers beside it. The title slide often gives the link ("Module 03, Lectures L4").
- **Weight.** Two numbers per unit: the share of lecture hours (from the lecture numbers) and, when past papers exist, the share of marks (section 5.3). Weight sets the question targets and which unit is split between writers. It never removes a slide point: coverage is not weighted.
- **Scope.** Topics after the chosen exam's date, or that the user rules out, are marked `out` with the reason and the date of the decision.
- **Textbook chapters.** "TB1 Ch. 3" becomes a page range of the textbook file, found from the running heads or the contents pages (`pdftotext -f A -l B`, search for "Chapter 3 /"). Only cited chapters are ever read.
- **Topics with no source.** A syllabus topic that no slide and no notes page mentions (PPL "Visual programming") is listed in the plan under "open". The user chooses: teach it from the cited textbook chapter (the chapter then carries a coverage duty for that topic only), or mark it `out`.

### 1.5 Without a syllabus

Five of the six folders have none. Then:

- **Units** are the decks, in file-name order. A deck with no number is placed by the orchestrator after reading its title and first content slides, and the position is confirmed in the plan (TOC "Turing Machine.pdf" comes after "Lec 23"). Its label is its title, never an invented lecture number.
- **Topics** are derived: for each deck, its title, its agenda or outline bullets, and the distinct slide titles with repeats collapsed (the inventory prints them). The orchestrator groups them into 3 to 8 topics a unit. The plan marks them `derived`, and the user sees them in `COURSE_PLAN.md`.
- **Weight** is the unit's share of slides, replaced by the share of marks when past papers exist.
- **Scope** is everything in the folder unless the user narrows it in call 1.

## 2. The course plan

Two files in `<repo>/subjects/<course>-plan/`, never in the course folder or OneDrive: `course-plan.json`, written by the orchestrator, and `COURSE_PLAN.md`, rendered from it by `node <skill>/scripts/intake.ts plan course-plan.json` so the two never disagree. The user approves the Markdown; the scaffold reads the JSON.

`intake.ts plan` exits 1 and writes nothing on any error: a source file missing or changed since its md5 was taken, a page range outside its file, a unit id, deck id, prefix or part file used twice, a unit with no deck or no part, a part range outside its deck, a topic that is `in` with no unit, an `out` topic with no reason, a sheet problem or paper question claimed by two units, one practice id naming two different sheets, a paper with `useAsQuestions` and no `questions`, a unit on two pages, a page estimated over 25 MB, two pages with the same page id, HTML file (case blind) or effective storage prefix, `writers` outside 1 to 3, a part given to a writer who does not exist, one writer with two parts in one wave, an unknown `precedence`, a file of the named inventory that is neither a source nor in `ignored` (byte copies, proven same-content copies and files the inventory marks irrelevant excepted; they are listed under "Files not used"), an inventory that cannot be read, an em or en dash anywhere. Warnings: a slides or notes source no unit uses, a unit with no topic, an `open` topic, a unit on no page, no `precedence`, no `inventory`. When the only errors are pages over the 25 MB budget, it writes `COURSE_PLAN.DRAFT.md` (the whole plan under a "not approvable" banner) so call 2 can show the user what to split. A worked example of a whole plan: `notes-kit/fixtures/plan-ppl.json` (PPL modules 0 to 5) where the development kit is present; its `inventory` is `plan-ppl.inventory.json` beside it (the output of `intake.ts inventory` on the PPL folder, as its first decision says), and every other file of that inventory is in its `ignored` list with a reason.

### 2.1 `course-plan.json`

```json
{
  "version": 1,
  "course": { "code": "CS F301", "title": "Principles of Programming Languages",
              "folder": "/abs/path/PPL", "unitWord": "Module" },
  "exam": { "target": "Comprehensive", "scope": "whole course",
            "components": [{ "name": "Mid-Semester Test", "percent": 30 }, { "name": "Comprehensive", "percent": 45 }] },
  "sources": [
    { "id": "s07", "file": "PPL - Lecture-wise/Module 03 - Control/module 3.pdf", "md5": "2d17...", "role": "slides", "pages": 40, "size": [453, 255] },
    { "id": "s08", "file": "PPL - Lecture-wise/Module 03 - Control/module 3 - notes.pdf", "role": "notes", "pages": 11, "size": [595, 841] },
    { "id": "s09", "file": "PPL - Lecture-wise/Module 03 - Control/CSF301-M03-Control-Tutorial.pdf", "role": "practice", "pages": 2 },
    { "id": "s40", "file": "PPL - Lecture-wise/00 - Course-wide/CS_F301_2026_27.pdf", "role": "syllabus", "pages": 4 },
    { "id": "s41", "file": "programminglangu0000seth_1.pdf", "role": "textbook", "pages": 664, "cite": "Sethi, Programming Languages: Concepts and Constructs, 2nd edition" }
  ],
  "topics": [
    { "id": "t11", "text": "Structured programming, syntax directed control flow", "module": "Control Abstraction",
      "lectures": "L4", "refs": ["TB1 Ch. 3", "Ref1 Ch. 8"], "units": ["M3"], "status": "in" },
    { "id": "t38", "text": "Visual programming", "module": "Logic and Concurrent Programming",
      "units": [], "status": "out", "reason": "no source in the folder; user decision 2026-12-06" }
  ],
  "units": [
    { "id": "M3", "n": 3, "label": "Module 3", "title": "Control Abstraction", "handoutLectures": "L4",
      "deck": [{ "source": "s07", "pages": [1, 40] }],
      "also": [{ "deck": "N3", "source": "s08", "pages": [1, 11], "kind": "notes", "cover": "all", "show": "link", "label": "Module 3 notes" }],
      "reference": [{ "source": "s41", "pages": [87, 130], "cite": "Sethi, Chapter 3" }],
      "practice": [{ "id": "T4", "source": "s09", "label": "Tutorial 4", "problems": ["1", "2", "3", "4", "5", "6"] }],
      "topics": ["t11", "t12", "t13"],
      "weight": { "hours": 0.04, "marks": 0.06 },
      "parts": [{ "file": "part4", "slides": [1, 40], "prefix": "p3-", "writer": 1, "wave": 2 }] }
  ],
  "pages": [
    { "id": "ppl-a", "title": "PPL Notes: Modules 0 to 5", "html": "PPL_Notes_M0_M5.html", "units": ["M0", "M1", "M2", "M3", "M4", "M5"], "estimateMB": 16.6 }
  ],
  "papers": [{ "id": "PP1", "source": "s50", "label": "Comprehensive 2024", "useAsQuestions": true,
               "questions": [{ "q": "3", "unit": "M3", "marks": 9, "page": 2, "topic": "t11" }] }],
  "ignored": [{ "file": "PPL Revision Notes.pdf", "role": "revision", "reason": "made earlier; user chose to ignore" }],
  "inventory": "/tmp/ppl-intake/inventory.json",
  "precedence": "slides-unless-notes-fuller",
  "decisions": [{ "date": "2026-12-06", "q": "Which exam?", "a": "Comprehensive, whole course" }],
  "open": []
}
```

Field notes:

- **`units[].id`** is the lecture id of the template (1 to 4 upper case letters and a number 0 to 99, no leading zero): the letter of the unit word (`L`, `M`, `W`), then the deck's first number. A course that counts from 0 (PPL Module 0) uses `M0`; its slide keys are `M0-1` and so on. When two files claim a number ("Lec 12-13" and "Lec 13"), the first keeps the first number of its range (`L12`) and the second takes its own (`L13`). When that still clashes, the orchestrator picks the next free number and the label carries the truth ("Lectures 12 and 13").
- **`deck`** is an ordered list of segments. One whole file is the common case and is used in place. Several segments are composed into `<project>/decks/<ID>.pdf` (section 2.3).
- **`also`** are sources with a coverage duty besides the deck. Each gets a deck id of its own: `N<n>` for instructor notes, and any other free letter for a second required document. `cover` is `all` (every page mapped or skipped) or `none`; `show` is `link` (page images in the HTML, opened from a source link, page keys `N3-4`) or `cite` (no images and no keys: named in words). A `cite` source with `cover: "all"` keeps its coverage duty (review 2, H3): the writer rows list its pages as "every point explained" and name its text file (`src/<id>.txt`); the page check S3 cannot see it, because it has no keys. A document that is the unit's only deck goes in `deck`, not in `also`.
- **`reference`** sources are extracted to text for the writers and cited in words. No images, no coverage duty.
- **`practice`** lists the sheets that feed the unit, each with a short id (`T4`, `P20`) and the problem numbers the orchestrator read off the sheet. A sheet may feed two units; each problem is then claimed by one.
- **`parts`** fixes the part file, slide range, id prefix, writer and wave. There are still at most three writers at a time (`writers` at the top level); a course runs in waves, and a writer thread carries on to the next unit of its wave sequence so it knows what earlier parts taught. Left out, `new-project.ts` hands parts to writers 1 to N in reading order, wave by wave.
- **`papers`**: every past paper the plan uses. With `useAsQuestions` the user approved using its questions: `questions` lists each one (`q` as printed, `unit` that answers it, `marks`, `page` of the paper, optional `topic`). `COURSE_PLAN.md` shows the selection for approval, the scaffold puts each question in `practice.json` under the paper's id (`id`, default `PP<n>`) and in the writer rows with its text file, and CP7 refuses a release that lost one. A paper without `useAsQuestions` serves weight and question kinds only.
- **`precedence`**: the answer to call 2 "When the slides and the instructor notes disagree, which wins?": `slides-unless-notes-fuller` (recommended: the slides win unless the notes are clearly the fuller source for that point), `slides`, `notes` or `ask`. Either way the passage names the other version, and a slip in either is an erratum corrected in place.
- **`writers`** (1 to 3) and each part's `writer` and `wave`: a writer number above `writers`, or one writer with two parts in one wave, is an error. Writer count and part count are independent.
- **`inventory`**: the `inventory.json` the plan was made from (absolute, or relative to the plan). Every file in it must be a source or in `ignored`, so no file of the folder drops out unseen.
- **`pages[].storagePrefix`** names the browser state of that page. Leave it out for a new page (the default is made from the page id); for a later edition of a published page, copy the old prefix so the reader's progress survives.
- **`pages`** are the output HTML files. `estimateMB` comes from the inventory's size samples.

### 2.2 `COURSE_PLAN.md` (what the user reads)

Rendered by `intake.ts plan`, in this order, with no dashes:

1. Course, exam target and scope, and the decisions taken so far.
2. **Units table:** unit, title, handout lectures, deck file and slides, instructor notes, sheets that feed it, weight (hours, marks), part files and writer.
3. **Topic table:** every syllabus topic with its unit, or "out" and the reason. Topics with no unit and no decision are listed first under "Needs your decision".
4. **Pages:** which units each HTML file holds and its estimated size against the budget.
5. **Files not used**, grouped by reason (duplicate, earlier notes, lab sheet not examined, needs a PDF export, irrelevant), so the user can spot a wrong call.
6. **Textbook:** the chapters that will be read, with page ranges.

### 2.3 Multi-lecture decks, decks across units, several decks per unit, and the textbook

| Case | Rule |
| :- | :- |
| A deck that covers several lectures ("Lec 5-6") | One unit, id from the first number (`L5`), label "Lectures 5 and 6". As today. Inside it, one `#` chapter per syllabus module or per lecture where the deck shows the break. |
| A deck that spans two syllabus modules | Stays one unit; the two modules become two chapters, each with its topics. It is cut into two units (two page-range segments of one file) only when the user wants the page to follow the handout's units exactly, or when another deck belongs between the two halves. |
| Overlapping file names (DL "Lec 10-12", "Lec 12-13", "Lec 13") | Each deck is its own unit; ids as in the field notes. The plan shows the overlap so the user can say which deck is current when one replaces another. |
| Several slide decks for one lecture (cloud-computing lecture 38) | One unit whose deck has several segments, composed in the listed order. The plan keeps the map from composed slide number to original file and page, and the brief and the audit print it. Segments may differ in page size; `build-slides.ts` already stores each slide's real size. |
| A tutorial deck that teaches (OS "Tutorial 6") | By the user's answer in call 1: a unit of its own placed after the lecture it follows (id letter `T`), or a segment appended to that lecture's deck. |
| A unit with no slide deck, only instructor notes | The notes file is the unit's deck (kind `pages`, shown in the side panel, see section 4). |
| A long deck with one writer too few | `--split` as today: the plan's `parts` list carries the slide ranges. |
| A whole textbook | Never a deck, never rendered. For each unit, only the chapters its topics cite: a page range, extracted with `pdftotext -f A -l B` into `src/` for the writers. A chapter becomes a required source for one topic only by the user's decision in 1.4. |

Composition uses poppler only (`pdfseparate`, `pdfunite`, both installed with the other poppler tools). The composed file is written into the project's `decks/` folder, never beside the originals.

## 3. Coverage model

A page is complete when three lists are empty: syllabus topics in scope with no explaining section, slide points not present and explained, instructor-notes points not present and explained. "Explained" is defined by the explanation standard and checked in the writer's final pass (spec section 12); the mechanical layer below finds where to look.

### 3.1 One mechanism for slides and notes pages

Instructor notes pages get slide keys like any deck: `N3-4` is page 4 of the module 3 notes. The existing marker grammar already takes a list of keys, so a section that explains slide 12 with help from notes page 3 carries `{slides:M3-12,N3-3}`, and a passage that exists only in the notes carries `{slides:N3-4}`.

What changes in `slide-audit.ts` (rules S1 to S8) and `check-content.ts`:

| Rule | Today | Change |
| :- | :- | :- |
| S1 | A key must be a slide of a lecture in the config | A key may also be a page of a source in `config.sources` |
| S3 | Every slide of a covered lecture is mapped or skipped | The same for every page of a source with `cover: 'all'`, once a part of its unit exists. Skips go in `notes.json` with a reason (cover page, contents page, reference list, a blank page) |
| S6, S7 | Warn on blocks marked `{slides:none}` | A block mapped only to notes pages counts as mapped |
| S8 | Warn when a slide is mapped in more than 3 places | For a `pages` source the limit is 8: one dense page feeds several sections |
| CP5 (new, error) | | In a marker that names keys of several decks, the unit deck's keys come first (the chapter's lecture and the side panel read the first key), and every other key belongs to a source attached to that unit |
| S9 (new, error, always) | | Every page of every deck and shown source is in `index.json` with a nonempty WebP, and the counts match the config: a missing image stops the publish before Vite runs |
| CP0 (new, error with `--strict`) | | A part that still holds the scaffold's "Unwritten scaffold stub" paragraph is unwritten; a real publish refuses it whatever the slide count |
| P5 (new, error) | | A `part*.md` in `web-content/` that the config does not list (an old revision) |

Spec section 6 (Recipe S) then reads "source point" where it says "slide point": the add-one rule, plain words first, keeping the source's strength, and errata apply to instructor notes exactly as to slides. One sentence changes in meaning: rule 10 ("additions are labelled") applies to textbook and outside material only. A point from the instructor notes is course content and carries no "this is an addition" clause.

### 3.2 The audit for dense pages

`slide-audit.ts` scores a slide by the share of its content words that occur in the passages mapped to it. A notes page holds five to ten times a slide's text, so one number for the page hides a missing paragraph. For a source of kind `pages` the audit therefore also splits each page's text into blocks (a numbered heading line such as "3.4.2 Ada: ..." starts a block; so does a blank line after 200 characters or more) and reports each block:

- new flag **`thin block`**: under 50 percent of the block's content words occur in the passages mapped to that page; the audit prints the block's heading or first twelve words and the best passage found elsewhere;
- existing flags `unmapped`, `skipped`, `check`, `misplaced?` and `needs eyes` (a page that is a figure or a scan) keep their meaning at page level;
- `AUDIT.md` gets one table per source after the slide tables, with the same Verdict column (`covered`, `covered elsewhere: <file:line>`, `gap: <what is missing>`).

The score stays what it is today: a sort order for a reviewer, not a verdict. The writer still reads every source page of the range, the notes pages beside the deck.

### 3.3 The topic matrix

`web-content/topics.json`, owned by the orchestrator. The scaffold fills it from the plan; the section ids come from each writer's report (new report item: topic to section map).

```json
{
  "t11": { "text": "Structured programming, syntax directed control flow", "units": ["M3", "M4"], "weight": 2,
           "sections": ["p3-goto", "p3-structured"] },
  "t20": { "text": "Coroutines", "units": ["M4"], "open": "waits for the user's decision in course-plan.json", "sections": [] },
  "t38": { "text": "Visual programming", "unit": null, "out": "no source in the folder; user decision 2026-12-06" }
}
```

`units` lists every unit of this page that the plan attaches the topic to (older matrices have one `unit`). An `open` topic stays in the matrix until the user decides.

- **CP1 (error with `--strict`):** every topic has at least one section id that exists in a part of one of its units, or an `out` reason; an `open` topic is an error until decided. A topic with neither stops the publish; a scaffold still prints `dry run: no content yet.` because "no section claims it yet" and "waits for a decision" count as not written.
- **CP7 (error):** the release check computes, from `course-plan.json` itself, every topic of the page's units and every sheet problem and selected paper question assigned to them, and requires each record in `topics.json` and `practice.json` with the plan's units and status. A record lost by the scaffold or an edit stops the release; the CP1 and CP3 totals can never shrink silently. An open or out topic with no unit yet is owed by every page. The scaffold records the approved plan's sha256 and path in `notes.config.ts` (`plan`); a missing project copy, an edited copy, or an approved plan that changed since the scaffold or the last sync is an error (verification review N2).
- **Changing the plan later** (an open topic decided, a question added or moved): edit the approved `course-plan.json` in `<repo>/subjects/<course>-plan/`, never the project copy; run `intake.ts plan` on it again (it writes the plan's sha256 into `COURSE_PLAN.md`), show `COURSE_PLAN.md` to the user, then run `new-project.ts --plan <approved plan> --page <id> --sync <project>` for each page. The sync refuses a plan edited after its `COURSE_PLAN.md` was rendered, rewrites only the project copy, the plan record and the two ledgers (keeping every topic's sections and every problem's question or drop reason), and lists what changed for the writers.
- **`ratings/coverage/TOPICS.md`**, written by `slide-audit.ts`: one row per topic with its unit, weight, the three source pages or slides that match its words best, the sections that claim it, the share of its content words found in them, and the number of questions in them. Flags: `unclaimed`; `no source` (no slide or notes page matches: the topic needs the textbook chapter or a user decision); `thin` (claimed, under 40 percent of its words found); `no question` (weight at or above the course median and no question in its sections).
- The matrix is the first thing the orchestrator reads at step 7 of the procedure, before the slide audit, because an unclaimed topic is a hole no per-slide check can see.

### 3.4 Conflicts between sources

A conflict is two sources of the course giving different facts, definitions, formulas, conventions or numbers for the same thing. A slip in one source is an erratum (spec section 6, rule 9); a real difference is a conflict. Both are handled where the content is, never collected at the end.

- **In the notes.** State both versions with their sources as links, then say which one the notes follow and why: "The slide gives X ([Slide 12](#slide:M3-12)). The module notes give Y ([Module 3 notes, page 3](#slide:N3-3)). These notes use X, because ...". The default winner is the plan's `precedence`; the writer departs from it only for a slip, and says so.
- **In the report.** Each writer hands in a conflicts table: the thing, source A with its key and wording, source B with its key and wording, the version followed, the reason, and whether an exam answer would change.
- **In the project.** The orchestrator enters each row in `web-content/conflicts.json` (`id`, `section`, `a`, `b`, `follows`, `note`). **CP4 (error):** the named section exists and holds a `#slide:` link to both keys (a source shown as `cite` is named in words and its entry says so). The same rows are rendered to `CONFLICTS.md` in the project folder.
- **To the user.** A conflict that changes an exam answer and that precedence does not settle (two definitions both in use, a formula with two conventions) goes to the user through the question tool before the part is published. The others are reported in the final summary.
- **Before hand-in.** For every conflict in its table, the writer checks that both versions are on the page, that the choice has a reason, and that the worked numbers follow the chosen version throughout.

## 4. How non-slide sources show up in the study page

The UI is final, so the rule is: reuse what exists, add nothing to the reading column.

| Source | In the HTML | How the student reaches it |
| :- | :- | :- |
| Unit deck (slides) | Every slide, as today | The side panel follows the reading line; large view; slides window |
| Instructor notes (`show: link`) | Every page as an image, 1000 px wide | A source link in the text opens the page in the existing large view; search finds page text |
| Practice sheet, tutorial sheet, lab sheet, past paper | No images | The question names its source in words (section 5) |
| Textbook, articles | No images | Named in words: "Sethi, section 3.4" |

Why this split:

- **Value.** A slide is what the student saw in class and what the exam refers to, so it earns a place beside the notes. An instructor notes page is prose that the study page re-explains; the student needs it to check the original wording, a code listing or a figure, which is a link's job. A sheet page adds nothing once its problem is on the page with a full solution.
- **Legibility.** An A4 page in a 439 px panel shows 10 pt text at about 7 px. It is readable only in the large view.
- **Size.** PPL's 86 notes pages cost about 6.3 MB of images at 73 KB a page, 8.6 MB in the HTML. That fits a page of six modules, not a page of the whole course beside 413 slides. Sheet and paper pages (249 for cloud-computing) would cost more than they give.

The alternative, treating a notes PDF as a second deck in the side panel, was weighed and rejected: the panel shows one image, the slide the reader is on is the better use of it, and a portrait page there is unreadable.

Three small app changes make the link work (implemented; `UI_DECISIONS.md`, "Source pages"). They are the only UI changes for source documents:

1. **The panel follows only keys of unit decks.** A marker's keys from a `link` source are ignored by the panel. A passage mapped only to notes pages behaves as a Notes only passage does today (the nearest earlier slide of the unit, dimmed).
2. **A `#slide:` link to a `link` source opens the large view directly** (`SlidePeek`), with the page, Previous and Next within that document, and the existing "Explained in the notes" list. Its header shows the source's label ("Module 3 notes, page 3") where a deck shows its lecture.
3. **In the large view a portrait page is fitted to the width and scrolls vertically.** Today's rule fits the whole image up to 780 px tall, which would show an A4 page 552 px wide. Landscape slides are unchanged.

Writers place a source link in three situations only, so the reading column gains no furniture: where the notes quote the source's wording ("The module notes write: ..."), at a conflict or an erratum, and in the lead sentence of a code listing or figure taken from the notes. **CP6 (warning):** a mapped notes page that no passage links to is listed, so the orchestrator can decide whether a link is owed.

**Size rules.** The plan estimates every page file: (slide images + notes page images) times 1.37, plus 4 MB. Over 25 MB, in this order: (1) split the course into more page files at a natural break (the Mid-Semester, a group of modules), which is the recommended option in call 2; (2) change instructor notes from `link` to `cite` for the units of lowest weight; (3) never shrink the slides below the template's render width. `maxHtmlMB` in each config is set from the estimate and capped at 25.

**A unit with no slides.** Its instructor notes are its deck and do show in the panel: there is nothing better to show. The student widens the panel with the divider or opens the large view; the page says nothing special about it.

## 5. Practice sheets, tutorial sheets and past papers

### 5.1 From a sheet problem to a question

For each sheet that feeds a unit, the plan lists its problem numbers. The unit's writer accounts for every one in the project's ledger, `web-content/practice.json`:

```json
{ "T4": { "label": "Tutorial 4", "source": "CSF301-M03-Control-Tutorial.pdf", "kind": "sheet",
          "units": ["M3", "M4"], "unitOf": { "1": "M3", "2": "M3", "5": "M4" },
          "problems": { "1": "p3-q-ticket-cascade", "2": "p3-q-ticket-break",
                        "5": { "drop": "needs the Ada compiler's exact message, which no source gives" } } },
  "PP1": { "label": "Comprehensive 2024", "source": "compre-2024.pdf", "kind": "paper",
           "units": ["M3"], "unitOf": { "3": "M3" }, "marks": { "3": 9 }, "page": { "3": 2 }, "problems": { "3": "" } } }
```

A sheet that feeds two units is one entry: the scaffold merges its problems and keeps each problem's unit in `unitOf`.

**CP3 (error with `--strict`):** every problem of every sheet in the ledger has a question id that exists, or a drop reason; and that question's text names the sheet's label. An empty entry (`""`) is "no question yet".

Rules for the writer (they go into the brief, section 8, and one paragraph of spec section 5):

1. **The problem is kept.** Its data, its parts and what it asks for are unchanged. Wording may be tidied for the reader of spec section 1, and a problem that leans on a figure gets the figure redrawn in TikZ. A long sheet problem with independent parts may become two questions.
2. **Attribution.** The question body starts with one clause naming the source: "From Tutorial 4, Question 3." Past paper questions name the exam and year: "From the Comprehensive Examination 2024, Part A, Question 1 (9 marks)."
3. **The solution is written from zero**, as a worked, conceptual or lettered solution of spec section 5, at the depth of the worked example in the notes. This holds whether or not the sheet prints a solution.
4. **A printed answer or solution is never copied.** It is used in one way: as the known value of **Check.** ("the sheet's answer key gives B, 324"), which is check kind 3 of spec section 4. If the writer's result differs, both are recomputed by a second route; a sheet error is then reported as an erratum beside the solution, and in the report.
5. **Multiple choice problems** become conceptual or worked questions with the options kept. The solution gives the answer, the reasoning, and under **Common wrong answer.** why the most tempting other option fails.
6. **Drop reasons** are few: the problem needs a tool or a machine (a lab step), it is outside the scope the user set, or it is word for word another problem already taken. "Too easy" and "same path as another" are not reasons.
7. **Placement.** After every method it uses has been taught (spec section 3), in the chapter of the topic it exercises. Sheet questions keep their sheet order within a chapter.

**The path rule and sheet problems.** Spec section 5 forbids two questions with the same path. Sheet problems are fixed, so they are entered in path table 2 first, and the rule binds the writer's own choices around them:

- a worked example in the text never uses a sheet problem's data (the sheet would stop being practice);
- the writer's own questions take paths that no sheet problem and no worked example took, until every branch of table 1 has fired;
- two sheet problems with one path both stay, and table 2 marks the second "from the course's sheet". Such rows are not a path fault.

So the questions of a unit are: all its sheet problems, plus as many of the writer's own as the branch table still needs. A unit with rich sheets needs few of its own; a unit with none is written as today.

### 5.2 Lab sheets

Reference by default: a lab sheet is a procedure at a machine, and its steps are not questions. When the user says the lab is examined (Comparc has a lab exam), the lab sheets become units of their own in a separate page, each sheet being the unit's deck of kind `pages`, and their tasks are treated as sheet problems.

### 5.3 Past papers

Used three ways, all recorded in the plan:

1. **Weight.** The orchestrator tags each paper question with a topic id and its marks, and the plan gives every unit its share of marks across the papers. Shares set the question targets of brief section 8. A topic that the papers never ask still gets full coverage.
2. **Question kinds.** The forms the papers use ("true or false with justification", "reduce to normal form showing each step", "design question with calculations") go into brief section 8 under "Question kinds that must exist", unit by unit.
3. **As questions,** when the user agreed in call 2: the plan lists each selected question under `papers[].questions` with its unit, marks and page, and the user approves that list in `COURSE_PLAN.md`. Rules 1 to 7 above, with the exam named. They go last in their chapter. A paper question that spans several units goes in the last of them.

Solutions to past papers found in the folder are treated by who issued them. An instructor's solution (PPL `midsem_solutions PPL_CSF301.pdf`) may serve as the known value of a check, as in rule 4. Solutions written by the student or by an earlier agent (the `.md` files beside the PPL papers) are never used.
