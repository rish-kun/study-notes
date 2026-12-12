// Project config contract. Pure types, no runtime code, so plain `node` (type
// stripping) and Vite can both read every project file.
//
// A project config is a .ts file whose default export is a ProjectConfig. It
// may live anywhere: scripts/project-env.ts finds it (NOTES_PROJECT_FILE, then
// NOTES_PROJECT=<id> for projects/<id>.ts, then ../notes.config.ts next to
// this web-app, then project.config.ts in this web-app). Every relative path
// in the config resolves against the folder of the config file.
//
// The page never sees the whole config: vite.config.js hands the app a plain
// data copy without `checks`, `merge`, `paths` and the deck PDF paths.

export interface LectureDef {
  id: string; // 'L3': the slide key prefix and the deck key. Letters (1 to 4, upper case) then a number 0 to 99 ('M0' for a course that counts from 0).
  n: number; // 3
  label: string; // 'Lecture 3'
  title: string; // 'Process Management'
  scope?: string; // one line describing the lecture (optional)
  deck: {
    pdf: string; // the slide PDF: absolute, or relative to paths.decks
    pages: number; // build-slides fails if pdfinfo disagrees
    render: [number, number]; // target pixels; aspect = render[0] / render[1]
    /**
     * A deck composed by new-project.ts --plan from several files or page
     * ranges (written to <project>/decks/<ID>.pdf): each segment's source file
     * (relative to the course folder), its pages, and the slide number it
     * starts at in the composed deck. The audit and the brief print this map.
     */
    from?: { file: string; pages: [number, number]; at: number }[];
  };
}

/**
 * A document besides the unit decks whose pages the notes must cover, for
 * example the instructor notes of a module (references/COURSE_INTAKE.md).
 * Its pages get slide keys like a deck ('N3-4' is page 4) and live in the same
 * web-content/slides/index.json, but the side panel and the slides window
 * never show them: a "#slide:N3-4" link opens the page in the large view.
 */
export interface SourceDef {
  id: string; // deck id, same grammar as a lecture id: 'N3'
  unit: string; // the lecture id it belongs to ('M3')
  kind: 'pages'; // portrait document pages (slides stay in lectures[])
  label: string; // 'Module 3 notes'
  pdf: string; // absolute, or relative to paths.decks
  pages: number;
  render: [number, number]; // target pixels, 1000 wide for an A4 page
  cover: 'all' | 'none'; // 'all': every page mapped or skipped (rule S3)
  show: 'link' | 'cite'; // 'link': page images in the HTML, opened from source links; 'cite': named in words, no images, no keys
}

export interface PartDef {
  file: string; // 'part1': web-content/part1.md and tex/parts/part1.tex
  lecture: string; // default lecture of the chapters in this file
  idPrefix: string; // 'p3-': every explicit id, diagram id and question id in the file starts with it ('' = legacy rule)
}

/** The next page of a course split over several pages (shown as a button at the end of the notes). */
export interface ContinueTo {
  label: string; // button text, for example 'Continue to next section'
  title: string; // what the next page holds, for example 'Lectures 21 to 40'
  site: string; // relative address on the study-notes site, for example '../signals-b/'
  file: string; // file name of the next released page in the same folder, for example 'Signals_Notes_L21_L40.html'
}

/**
 * A course split over several pages (UX round 1). Each page's config lists
 * every part in course order and says which one it is (`index`, from 0). The
 * page header then leads with "Part 1 of 2 · Lectures 1 to 20", the top bar
 * shows a small part switch, the end of the notes offers the next part and
 * the start and end offer the previous one. Replaces `continueTo` (which still
 * works when `course` is absent).
 */
export interface CoursePart {
  label: string; // 'Part 1'
  title: string; // 'Lectures 1 to 20': what the reader looks for; its numbers also tell search which part holds a lecture
  topics?: string; // one line of what the part covers, shown under the continue and back buttons
  site: string; // relative address on the study-notes site, for example '../signals-b/' (the current part's own entry is not linked)
  file: string; // file name of the released page in the same folder, for example 'Signals_Notes_L21_L40.html'
}
export interface Course {
  /**
   * The course id (UX round 5), the same on every part: lower case letters,
   * digits, '-' and '_', 2 to 41 characters, for example 'signals'. The parts
   * share the reader's settings under '<id>:course-prefs' and the slides
   * window follows the reader between them. Default: a slug of `name`.
   */
  id?: string;
  name?: string; // the course name, for example 'Signals and Systems' (default: docTitle)
  parts: CoursePart[];
  index: number; // which of `parts` this page is, from 0
  /**
   * Places in another part that this page builds on (UX round 3), linked under
   * the header beside "Back to Part 1": for example
   * { part: 0, label: 'Lecture 12: Fourier Series', target: 'l12a-fourier' }.
   * `target` is an id on that page; the link carries it as the hash, and that
   * page lands there over its saved reading position.
   */
  refs?: { part: number; label: string; target: string }[];
}

/** Words the page shows for the subject (all optional). */
export interface UiText {
  brand?: string; // top bar brand, default: pageTitle
  subject?: string; // header kicker, for example 'Operating Systems'; default: docTitle
  unit?: string; // one slide deck, default 'Lecture'
  units?: string; // plural, default unit + 's'
  traceFault?: string; // legend for cells marked F in trace tables, '' hides it; default 'F: marked change'
  traceHit?: string; // legend for cells marked H, '' hides it; default 'H: unchanged'
}

/** A widget preset check: a function (null when fine, else a reason) or a spec string (see scripts/project-checks.ts, specCheck). */
export type CheckSpec = string | ((v: string) => string | null);

/** Checker data of check-content.ts (all optional). File keys are part file names, for example 'part1.md'. */
export interface ProjectChecks {
  /** Ids that must exist in the named file. */
  registry?: Record<string, string[]>;
  /** Substrings that must stay in each file (whitespace ignored). Never loosen. */
  verified?: Record<string, string[]>;
  /** Widget id -> preset key -> check. Merged over the KEYS export of each widget pack (config wins). */
  widgetKeys?: Record<string, Record<string, CheckSpec>>;
  minFigures?: number; // default 0; counts diagrams and graphs that redraw a slide, never own graphs
  exactFigures?: number; // pins the figure count when set (the same count)
  /** Graphs of the writer's own ("from": "own") a part file may hold before G13 warns (scripts/graph-checks.ts). Default 3. */
  maxOwnGraphs?: number;
  minQuestions?: number; // default 0
  /** Directive names that are errors, for example ['overview', 'related']. */
  forbiddenDirectives?: string[];
  /** Extra self-check scripts run by publish.ts (relative to the config). Each pack folder's *.check.ts run anyway. */
  selfChecks?: string[];
  /** Extra folders or files whose text check-content and publish scan for em and en dashes (relative to the config). */
  dashScan?: string[];
  /**
   * Writing-standard checks (scripts/explain-checks.ts; rules in the study-notes-site skill, references/MECHANICAL_CHECKS.md).
   * 'strict' (the default): the reliable rules are errors under --strict, warnings without it.
   * 'warn': every finding is a warning. 'off': not run, and the legacy style warnings stay
   * (for notes written before the standard).
   */
  explain?: 'off' | 'warn' | 'strict';
  /** Short forms the reader already knows, exempt from the abbreviation rule L2 (for example ['CPU', 'OS']). */
  explainKnownAbbrevs?: string[];
}

/** Optional: build this project's content from copies of other projects (scripts/sync-sources.ts). */
export interface MergeConfig {
  sources: {
    dir: string; // the source project folder (holds web-content/)
    parts: {
      from: string; // part file in the source project ('part1')
      to: string; // part file here ('part7')
      /** Id renames: every explicit id, diagram id and question id of the file gets `prefix`; a leading match of `local` (a regex source) is dropped first. */
      rename?: { prefix: string; local?: string };
    }[];
  }[];
  lock?: string; // checksum file, default <root>/sources.lock.json
  /** Optional drift report: the web-app the app code was copied from, and the files that differ on purpose. */
  appBase?: string;
  appOwn?: string[];
}

export interface ProjectPaths {
  root?: string; // project folder; default: the config's folder, or the parent of web-app for a config inside web-app
  content?: string; // default <root>/web-content
  tex?: string; // default <root>/tex
  decks?: string; // folder of the deck PDFs, default <root>/decks
  slideText?: string; // pdftotext output per deck (<lecture>.txt, pages split by form feeds), default <root>/src
  ratings?: string; // previews and audits, default <root>/ratings
  output?: string; // folder publish.ts writes output.html into, default the parent of <root>
}

export interface ProjectConfig {
  id: string; // 'chem1'
  storagePrefix: string; // 'chem1notes' -> keys 'chem1notes:v1', 'chem1notes:study:v1', channel 'chem1notes-slides'; unique per study file
  tmpPrefix: string; // 'chem1notes' -> /tmp/chem1notes-build-publish, -slides-*, ...
  pageTitle: string;
  docTitle: string;
  /**
   * The letters of the badge on the page icon (scripts/subject-icon.ts): 1 or
   * 2 characters, each A-Z or 0-9, for example 'CA'. Every page of a course
   * should carry the same one. Default: the initials of the first two
   * significant words of the subject title (course.name, then ui.subject,
   * then docTitle; "of", "and", "the", "to", "in", "for", "a" and "an" are
   * skipped), or the first two letters of a one word title.
   */
  iconBadge?: string;
  output: { html: string; pdf?: string }; // file name written into paths.output
  /** Optional: the page that follows this one when a course is split over several pages; a button at the end of the notes opens it. */
  continueTo?: ContinueTo;
  /** Optional: the parts of a course split over several pages (see Course). Wins over continueTo. */
  course?: Course;
  /**
   * Optional: the home page of the site this page is published on, relative
   * to the page, for example '../' for docs/<slug>/index.html on the
   * study-notes site (skill/scripts/site.ts). The Aa menu's "Edit the prompt"
   * link of Ask AI opens <siteHome>#settings there; it is shown only when the
   * page is served over http or https. Without it (or in a saved offline
   * copy) the page uses the standard prompt. new-project.ts writes '../' for
   * a project made inside a site repo.
   */
  siteHome?: string;
  lectures: LectureDef[]; // in reading order
  /** Documents with a coverage duty besides the decks (instructor notes); see SourceDef. */
  sources?: SourceDef[];
  parts: PartDef[]; // in reading order
  /**
   * Widget packs, in order. Each entry is a pack folder (with index.ts or
   * index.tsx exporting WIDGETS) or a pack module file (.ts/.tsx exporting
   * WIDGETS), absolute or relative to the config; a bare name such as 'l35'
   * means src/widgets/packs/<name>.ts (legacy). A pack may also export KEYS
   * (preset checks, see ProjectChecks.widgetKeys) from a keys.ts beside it.
   */
  widgetPacks: string[];
  slideBudgetMB?: number; // raw WebP budget of build-slides.ts (default 3.6)
  sourceBudgetMB?: number; // raw WebP budget of the source pages (config.sources), a second budget line of build-slides.ts
  maxHtmlMB?: number; // size cap of the published file in publish.ts (default 8.0)
  /**
   * Dark slides (the dark looks of the reader's "Slide colours" picker).
   * false: no dark slides and no pipeline, and build-slides.ts writes no
   * dark.json; the picker then offers Match, Original, Paper and Sepia only.
   * Default: on.
   */
  slideDark?: false | {
    default?: 'match' | 'original' | 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast'; // the reader's starting slide colour (src/lib/slideToneCore.ts); default 'match'
    decks?: Record<string, 'keep'>; // a deck (lecture or source id) that is already dark: every slide kept whole
  };
  // Lectures that came from one source notes file, for a page that merges
  // several (lecture ids, in reading order). A hover term (curated or
  // automatic) shows its card only within its own group, as in the separate
  // files. Default: all lectures in one group. A lecture left out is a group
  // of its own.
  lectureGroups?: string[][];
  ui?: UiText;
  /** Slide text lines that are never a slide title (regex sources, case insensitive), for example a course footer. */
  slideTitleIgnore?: string[];
  paths?: ProjectPaths;
  /** The content folder is used in place (a regression fixture): build-slides.ts and sync-sources.ts refuse to write into it. */
  readOnlyContent?: boolean;
  checks?: ProjectChecks;
  merge?: MergeConfig;
  /**
   * Set by new-project.ts --plan (and --sync): the approved course plan this project
   * follows. Rule CP7 then requires <root>/<file>, with exactly this sha256, and
   * errors when the approved plan at `approved` no longer has it (edit the approved
   * plan, run intake.ts plan again, then new-project.ts --sync). Never shown to the page.
   */
  plan?: { file: string; sha256: string; approved?: string };
}
