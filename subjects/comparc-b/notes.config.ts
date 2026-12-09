// Project config of "Computer Architecture" (made by study-notes-site/scripts/new-project.ts).
// The web-app finds this file as ../notes.config.ts; NOTES_PROJECT_FILE=<path>
// picks another config. Every relative path resolves against this folder.
// Contract: web-app/projects/types.ts. Raise checks.minFigures and
// checks.minQuestions, and fill checks.registry and checks.verified, as the
// notes take shape (they are never loosened afterwards). Keep storagePrefix
// for every later edition of this page: readers' saved progress lives under it.
import type { ProjectConfig } from './web-app/projects/types.ts';

const config: ProjectConfig = {
  id: "comparc-b",
  storagePrefix: "comparcbnotes",
  tmpPrefix: "comparcbnotes",
  pageTitle: "Computer Architecture Notes: Lectures 21 to 43",
  docTitle: "Computer Architecture",
  output: {
    html: "CompArch_Notes_L21_L43.html"
  },
  // Ask AI: "Edit the prompt" in the Aa menu opens the site home page's Settings (docs/index.html#settings)
  siteHome: "../",
  course: {
    id: "comparc",
    name: "Computer Architecture",
    index: 1,
    refs: [
      { part: 0, label: "Lecture 18: Pipeline Hazards", target: "l18a-hazards" }
    ],
    parts: [
      {
        label: "Part 1",
        title: "Lectures 1 to 20",
        topics: "Performance, the MIPS instruction set, arithmetic, the single cycle and multicycle datapaths, and pipelining",
        site: "../comparc-a/",
        file: "CompArch_Notes_L1_L20.html"
      },
      {
        label: "Part 2",
        title: "Lectures 21 to 43",
        topics: "Pipeline hazards, branch prediction, caches and instruction level parallelism",
        site: "../comparc-b/",
        file: "CompArch_Notes_L21_L43.html"
      }
    ]
  },  ui: {
    brand: "Computer Architecture Notes",
    subject: "Computer Architecture",
    unit: "Lecture",
    units: "Lectures"
  },
  lectures: [
    {
      id: "L21",
      n: 21,
      label: "Lectures 21 to 25",
      title: "Pipelined Hazards",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 21-25 Pipelined Hazards.pdf",
        pages: 49,
        render: [1280, 720]
      }
    },
    {
      id: "L25",
      n: 25,
      label: "Lectures 25 to 27",
      title: "Branch Predictors",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec-25-27 Branch Predictors.pdf",
        pages: 43,
        render: [1280, 720]
      }
    },
    {
      id: "L30",
      n: 30,
      label: "Lectures 30 to 36",
      title: "Memory Hierarchy",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec-30-36 Memory Hierarchy.pdf",
        pages: 69,
        render: [1280, 720]
      }
    },
    {
      id: "L37",
      n: 37,
      label: "Lectures 37 to 41",
      title: "Instruction Level Parallelism I",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec-37-41 Instruction Level Parallelism.pdf",
        pages: 88,
        render: [1280, 720]
      }
    },
    {
      id: "L42",
      n: 42,
      label: "Lectures 42 and 43",
      title: "Instruction Level Parallelism II",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec-41-43 Instruction Level Parallelism-II.pdf",
        pages: 27,
        render: [1280, 720]
      }
    }
  ],
  parts: [
    {
      file: "part11",
      lecture: "L21",
      idPrefix: "l21a-"
    },
    {
      file: "part12",
      lecture: "L21",
      idPrefix: "l21b-"
    },
    {
      file: "part13",
      lecture: "L25",
      idPrefix: "l25-"
    },
    {
      file: "part14",
      lecture: "L30",
      idPrefix: "l30a-"
    },
    {
      file: "part15",
      lecture: "L30",
      idPrefix: "l30b-"
    },
    {
      file: "part16",
      lecture: "L37",
      idPrefix: "l37a-"
    },
    {
      file: "part17",
      lecture: "L37",
      idPrefix: "l37b-"
    },
    {
      file: "part18",
      lecture: "L37",
      idPrefix: "l37c-"
    },
    {
      file: "part19",
      lecture: "L42",
      idPrefix: "l42-"
    }
  ],
  widgetPacks: [
    "./widgets/example",
    "./widgets/perf-isa",
    "./widgets/datapath",
    "./widgets/ilp",
    "./widgets/memory-branch"
  ],
  slideBudgetMB: 9.0,
  maxHtmlMB: 17,
  slideTitleIgnore: [],
  paths: {
    content: "./web-content",
    tex: "./tex",
    slideText: "./src",
    ratings: "./ratings",
    output: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes"
  },
  plan: {
    file: "course-plan.json",
    sha256: "4b07435f6a5a28a1277351237eea923925cd1eea8b1c5b0c31325c42e3d39a73",
    approved: "/Users/rishit/Coding/study-notes/subjects/comparc-plan/course-plan.json"
  },
  checks: {
    registry: {
      "part11.md": [
        "l21a-pipelined-hazards",
        "l21a-forwarding-unit",
        "l21a-hazard-detection-unit"
      ],
      "part12.md": [
        "l21b-pipelined-hazards",
        "l21b-branch-in-id",
        "l21b-performance-comparison"
      ],
      "part13.md": [
        "l25-branch-predictors",
        "l25-two-bit-predictor",
        "l25-correlating-predictors"
      ],
      "part14.md": [
        "l30a-memory-hierarchy",
        "l30a-direct-mapped-cache",
        "l30a-cache-performance"
      ],
      "part15.md": [
        "l30b-memory-hierarchy",
        "l30b-set-associative-mapping",
        "l30b-multilevel-caches"
      ],
      "part16.md": [
        "l37a-instruction-level-parallelism-i",
        "l37a-data-dependences",
        "l37a-loop-unrolling"
      ],
      "part17.md": [
        "l37b-instruction-level-parallelism-i",
        "l37b-tomasulo-organization",
        "l37b-three-stages"
      ],
      "part18.md": [
        "l37c-instruction-level-parallelism-i",
        "l37c-register-renaming",
        "l37c-precise-interrupts"
      ],
      "part19.md": [
        "l42-instruction-level-parallelism-ii",
        "l42-reorder-buffer"
      ]
    },
    verified: {},
    selfChecks: [
      "./web-app/src/lib/searchNorm.check.ts",
      "./web-app/src/lib/recapEcho.check.ts",
      "./web-app/src/lib/widgetMemoryCore.check.ts",
      "./web-app/src/lib/courseCore.check.ts",
      "./web-app/src/lib/askCore.check.ts"
    ],
    minFigures: 0,
    minQuestions: 0,
    forbiddenDirectives: [
      "overview",
      "related"
    ]
  }
};

export default config;
