// Project config of "Theory of Computation" (made by study-notes-site/scripts/new-project.ts).
// The web-app finds this file as ../notes.config.ts; NOTES_PROJECT_FILE=<path>
// picks another config. Every relative path resolves against this folder.
// Contract: web-app/projects/types.ts. Raise checks.minFigures and
// checks.minQuestions, and fill checks.registry and checks.verified, as the
// notes take shape (they are never loosened afterwards). Keep storagePrefix
// for every later edition of this page: readers' saved progress lives under it.
import type { ProjectConfig } from './web-app/projects/types.ts';

const config: ProjectConfig = {
  id: "toc-b",
  storagePrefix: "tocbnotes",
  tmpPrefix: "tocbnotes",
  pageTitle: "Theory of Computation Notes: Context-Free Languages and PDAs",
  docTitle: "Theory of Computation",
  output: {
    html: "TOC_Notes_B_CFL_PDA.html"
  },
  siteHome: "../",
  course: {
    id: "toc",
    name: "Theory of Computation",
    index: 1,
    parts: [
      {
        label: "Part 1",
        title: "Regular languages",
        topics: "Finite automata, NFAs, regular expressions, closure, DFA minimization and the pumping lemma",
        site: "../toc-a/",
        file: "TOC_Notes_A_Regular_Languages.html"
      },
      {
        label: "Part 2",
        title: "Context-free languages and PDAs",
        topics: "CFGs, parse trees and ambiguity, CNF, CYK, PDAs, CFG and PDA equivalence, DPDAs, the CFL pumping lemma and parsing",
        site: "../toc-b/",
        file: "TOC_Notes_B_CFL_PDA.html"
      },
      {
        label: "Part 3",
        title: "Turing machines, computability and complexity",
        topics: "Turing machines and variants, decidability, undecidability, reductions, Rice's theorem, P, NP and NP-completeness",
        site: "../toc-c/",
        file: "TOC_Notes_C_TM_Computability_Complexity.html"
      }
    ]
  },
  ui: {
    brand: "Theory of Computation Notes",
    subject: "Theory of Computation",
    unit: "Lecture",
    units: "Lectures"
  },
  lectures: [
    {
      id: "L12",
      n: 12,
      label: "Lectures 12 and 13",
      title: "Context-Free Grammars",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 12-13.pdf",
        pages: 22,
        render: [1280, 720]
      }
    },
    {
      id: "L14",
      n: 14,
      label: "Lecture 14",
      title: "Grammars: Derivations, Parse Trees and Ambiguity",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 14.pdf",
        pages: 11,
        render: [1280, 720]
      }
    },
    {
      id: "L15",
      n: 15,
      label: "Lecture 15",
      title: "Chomsky Normal Form of CFG",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 15.pdf",
        pages: 45,
        render: [1280, 720]
      }
    },
    {
      id: "L16",
      n: 16,
      label: "Lecture 16",
      title: "Decision Problems in CFG",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 16.pdf",
        pages: 34,
        render: [1280, 720]
      }
    },
    {
      id: "L17",
      n: 17,
      label: "Lecture 17",
      title: "Pushdown Automaton",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 17.pdf",
        pages: 20,
        render: [1280, 720]
      }
    },
    {
      id: "L18",
      n: 18,
      label: "Lecture 18",
      title: "Equivalence of CFG and PDA: CFG to PDA",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 18.pdf",
        pages: 19,
        render: [1280, 720]
      }
    },
    {
      id: "L19",
      n: 19,
      label: "Lecture 19",
      title: "Equivalence of CFG and PDA: PDA to CFG",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 19.pdf",
        pages: 19,
        render: [1280, 720]
      }
    },
    {
      id: "L20",
      n: 20,
      label: "Lecture 20",
      title: "Closure Properties of CFLs",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 20.pdf",
        pages: 13,
        render: [1280, 720]
      }
    },
    {
      id: "L21",
      n: 21,
      label: "Lecture 21",
      title: "Determinism in Pushdown Automaton",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 21.pdf",
        pages: 26,
        render: [1280, 720]
      }
    },
    {
      id: "L22",
      n: 22,
      label: "Lecture 22",
      title: "Non-Context-Free Languages",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 22.pdf",
        pages: 25,
        render: [1280, 720]
      }
    },
    {
      id: "L23",
      n: 23,
      label: "Lecture 23",
      title: "Closure Properties of DCFLs, Determinism and Parsing",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 23.pdf",
        pages: 32,
        render: [1280, 720]
      }
    }
  ],
  parts: [
    {
      file: "part9",
      lecture: "L12",
      idPrefix: "l12-"
    },
    {
      file: "part10",
      lecture: "L14",
      idPrefix: "l14-"
    },
    {
      file: "part11",
      lecture: "L15",
      idPrefix: "l15-"
    },
    {
      file: "part12",
      lecture: "L16",
      idPrefix: "l16-"
    },
    {
      file: "part13",
      lecture: "L17",
      idPrefix: "l17-"
    },
    {
      file: "part14",
      lecture: "L18",
      idPrefix: "l18-"
    },
    {
      file: "part15",
      lecture: "L19",
      idPrefix: "l19-"
    },
    {
      file: "part16",
      lecture: "L20",
      idPrefix: "l20-"
    },
    {
      file: "part17",
      lecture: "L21",
      idPrefix: "l21-"
    },
    {
      file: "part18",
      lecture: "L22",
      idPrefix: "l22-"
    },
    {
      file: "part19",
      lecture: "L23",
      idPrefix: "l23-"
    }
  ],
  widgetPacks: [
    "./widgets/example",
    "./widgets/pda",
    "./widgets/cyk",
    "./widgets/cnf"
  ],
  slideBudgetMB: 11,
  maxHtmlMB: 22,
  slideTitleIgnore: [],
  paths: {
    content: "./web-content",
    tex: "./tex",
    slideText: "./src",
    ratings: "./ratings",
    output: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes"
  },
  plan: {
    file: "course-plan.json",
    sha256: "8011939ebe8e590fcb852f0fb5fbe1fd4b0c1487ad2cff8dd9753e0c198ae15d",
    approved: "/Users/rishit/Coding/study-notes/subjects/toc-plan/course-plan.json"
  },
  checks: {
    registry: {
      "part9.md": [
        "l12-context-free-grammars",
        "l12-cfg-formal-definition",
        "l12-designing-cfgs",
        "l12-chomsky-hierarchy"
      ],
      "part10.md": [
        "l14-grammars-derivations-parse-trees-and-amb",
        "l14-leftmost-rightmost",
        "l14-parse-trees",
        "l14-ambiguity"
      ],
      "part11.md": [
        "l15-chomsky-normal-form-of-cfg",
        "l15-cnf-definition",
        "l15-removing-null-unit-useless",
        "l15-cnf-conversion"
      ],
      "part12.md": [
        "l16-decision-problems-in-cfg",
        "l16-emptiness-finiteness",
        "l16-cyk"
      ],
      "part13.md": [
        "l17-pushdown-automaton",
        "l17-pda-formal-definition",
        "l17-acceptance"
      ],
      "part14.md": [
        "l18-equivalence-of-cfg-and-pda-cfg-to-pda",
        "l18-cfg-to-pda"
      ],
      "part15.md": [
        "l19-equivalence-of-cfg-and-pda-pda-to-cfg",
        "l19-configurations",
        "l19-pda-to-cfg"
      ],
      "part16.md": [
        "l20-closure-properties-of-cfls",
        "l20-closure-cfl",
        "l20-intersection-regular",
        "l20-non-closure"
      ],
      "part17.md": [
        "l21-determinism-in-pushdown-automaton",
        "l21-dpda-definition",
        "l21-dcfl"
      ],
      "part18.md": [
        "l22-non-context-free-languages",
        "l22-cfl-pumping-lemma",
        "l22-non-cfl-proofs"
      ],
      "part19.md": [
        "l23-closure-properties-of-dcfls-determinism",
        "l23-dcfl-closure",
        "l23-left-factoring-recursion"
      ]
    },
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
