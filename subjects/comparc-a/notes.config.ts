// Project config of "Computer Architecture" (made by study-notes-site/scripts/new-project.ts).
// The web-app finds this file as ../notes.config.ts; NOTES_PROJECT_FILE=<path>
// picks another config. Every relative path resolves against this folder.
// Contract: web-app/projects/types.ts. Raise checks.minFigures and
// checks.minQuestions, and fill checks.registry and checks.verified, as the
// notes take shape (they are never loosened afterwards). Keep storagePrefix
// for every later edition of this page: readers' saved progress lives under it.
import type { ProjectConfig } from './web-app/projects/types.ts';

const config: ProjectConfig = {
  id: "comparc-a",
  storagePrefix: "comparcanotes",
  tmpPrefix: "comparcanotes",
  pageTitle: "Computer Architecture Notes: Lectures 1 to 20",
  docTitle: "Computer Architecture",
  output: {
    html: "CompArch_Notes_L1_L20.html"
  },
  // Ask AI: "Edit the prompt" in the Aa menu opens the site home page's Settings (docs/index.html#settings)
  siteHome: "../",
  course: {
    id: "comparc",
    name: "Computer Architecture",
    index: 0,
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
  },
  ui: {
    brand: "Computer Architecture Notes",
    subject: "Computer Architecture",
    unit: "Lecture",
    units: "Lectures"
  },
  lectures: [
    {
      id: "L1",
      n: 1,
      label: "Lectures 1 to 3",
      title: "Introduction and CPU Performance Measurement",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 1-3_Introduction and CPU Performance Measurement.pdf",
        pages: 46,
        render: [1280, 720]
      }
    },
    {
      id: "L4",
      n: 4,
      label: "Lectures 4 to 6",
      title: "MIPS Instruction Set",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 4-6_MIPS Instruction Set.pdf",
        pages: 41,
        render: [1280, 720]
      }
    },
    {
      id: "L7",
      n: 7,
      label: "Lectures 7 and 8",
      title: "Arithmetic for Computers",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 7-8 Arithmetic for Computers.pdf",
        pages: 51,
        render: [1280, 720]
      }
    },
    {
      id: "L10",
      n: 10,
      label: "Lectures 10 and 11",
      title: "ALU Design",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 10-11 ALU Design.pdf",
        pages: 14,
        render: [1280, 720]
      }
    },
    {
      id: "L12",
      n: 12,
      label: "Lectures 12 and 13",
      title: "Single Cycle Datapath Implementation",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 12-13 Single Cycle Datapath Implementation.pdf",
        pages: 25,
        render: [1280, 720]
      }
    },
    {
      id: "L13",
      n: 13,
      label: "Lecture 13",
      title: "Single Cycle Control Unit",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 13 Single Cycle Control Unit.pdf",
        pages: 31,
        render: [1280, 720]
      }
    },
    {
      id: "L14",
      n: 14,
      label: "Lectures 14 and 15",
      title: "Multicycle Datapath Implementation",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 14-15 Multicycle Datapath Implementation.pdf",
        pages: 35,
        render: [1280, 720]
      }
    },
    {
      id: "L16",
      n: 16,
      label: "Lectures 16 and 17",
      title: "Multicycle Control",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 16-17 Multicycle Control.pdf",
        pages: 34,
        render: [1280, 720]
      }
    },
    {
      id: "L18",
      n: 18,
      label: "Lectures 18 to 20",
      title: "Pipelined Architecture",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 18-20 Pipelined Architecture.pdf",
        pages: 62,
        render: [1280, 720]
      }
    }
  ],
  parts: [
    {
      file: "part1",
      lecture: "L1",
      idPrefix: "l1-"
    },
    {
      file: "part2",
      lecture: "L4",
      idPrefix: "l4-"
    },
    {
      file: "part3",
      lecture: "L7",
      idPrefix: "l7-"
    },
    {
      file: "part4",
      lecture: "L10",
      idPrefix: "l10-"
    },
    {
      file: "part5",
      lecture: "L12",
      idPrefix: "l12-"
    },
    {
      file: "part6",
      lecture: "L13",
      idPrefix: "l13-"
    },
    {
      file: "part7",
      lecture: "L14",
      idPrefix: "l14-"
    },
    {
      file: "part8",
      lecture: "L16",
      idPrefix: "l16-"
    },
    {
      file: "part9",
      lecture: "L18",
      idPrefix: "l18a-"
    },
    {
      file: "part10",
      lecture: "L18",
      idPrefix: "l18b-"
    }
  ],
  widgetPacks: [
    "./widgets/example",
    "./widgets/perf-isa",
    "./widgets/datapath"
  ],
  slideBudgetMB: 10.1,
  maxHtmlMB: 22,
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
      "part1.md": [
        "l1-introduction-and-cpu-performance-measure"
      ],
      "part2.md": [
        "l4-mips-instruction-set"
      ],
      "part3.md": [
        "l7-arithmetic-for-computers"
      ],
      "part4.md": [
        "l10-alu-design"
      ],
      "part5.md": [
        "l12-single-cycle-datapath-implementation"
      ],
      "part6.md": [
        "l13-single-cycle-control-unit"
      ],
      "part7.md": [
        "l14-multicycle-datapath-implementation"
      ],
      "part8.md": [
        "l16-multicycle-control"
      ],
      "part9.md": [
        "l18a-pipelined-architecture"
      ],
      "part10.md": [
        "l18b-pipelined-architecture"
      ]
    },
    selfChecks: [
      "./web-app/src/lib/searchNorm.check.ts",
      "./web-app/src/lib/recapEcho.check.ts",
      "./web-app/src/lib/widgetMemoryCore.check.ts",
      "./web-app/src/lib/courseCore.check.ts",
      "./web-app/src/lib/askCore.check.ts"
    ],
    verified: {},
    minFigures: 0,
    minQuestions: 0,
    forbiddenDirectives: [
      "overview",
      "related"
    ]
  }
};

export default config;
