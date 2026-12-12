// Project config of "Theory of Computation" (made by study-notes-site/scripts/new-project.ts).
// The web-app finds this file as ../notes.config.ts; NOTES_PROJECT_FILE=<path>
// picks another config. Every relative path resolves against this folder.
// Contract: web-app/projects/types.ts. Raise checks.minFigures and
// checks.minQuestions, and fill checks.registry and checks.verified, as the
// notes take shape (they are never loosened afterwards). Keep storagePrefix
// for every later edition of this page: readers' saved progress lives under it.
import type { ProjectConfig } from './web-app/projects/types.ts';

const config: ProjectConfig = {
  id: "toc-a",
  storagePrefix: "tocanotes",
  tmpPrefix: "tocanotes",
  pageTitle: "Theory of Computation Notes: Regular Languages",
  docTitle: "Theory of Computation",
  output: {
    html: "TOC_Notes_A_Regular_Languages.html"
  },
  siteHome: "../",
  course: {
    id: "toc",
    name: "Theory of Computation",
    index: 0,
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
      id: "L1",
      n: 1,
      label: "Lectures 1 to 3",
      title: "Computation and Finite Automata",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 1-3.pdf",
        pages: 21,
        render: [1280, 720]
      }
    },
    {
      id: "L4",
      n: 4,
      label: "Lecture 4",
      title: "Non-Determinism in Finite Automata",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 4.pdf",
        pages: 11,
        render: [1280, 720]
      }
    },
    {
      id: "L5",
      n: 5,
      label: "Lecture 5",
      title: "Equivalence of NFA and DFA",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 5.pdf",
        pages: 6,
        render: [1280, 720]
      }
    },
    {
      id: "L6",
      n: 6,
      label: "Lecture 6",
      title: "Regular Expressions",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 6.pdf",
        pages: 9,
        render: [1280, 720]
      }
    },
    {
      id: "L7",
      n: 7,
      label: "Lectures 7 and 8",
      title: "Regular Expressions and their Equivalence with FA",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 7-8.pdf",
        pages: 34,
        render: [1280, 720]
      }
    },
    {
      id: "L9",
      n: 9,
      label: "Lecture 9",
      title: "Closure under Regular Operations",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 9.pdf",
        pages: 21,
        render: [1280, 720]
      }
    },
    {
      id: "L10",
      n: 10,
      label: "Lecture 10",
      title: "Minimization of DFA",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 10.pdf",
        pages: 23,
        render: [1280, 720]
      }
    },
    {
      id: "L11",
      n: 11,
      label: "Lecture 11",
      title: "Non-Regular Languages",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 11.pdf",
        pages: 13,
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
      lecture: "L5",
      idPrefix: "l5-"
    },
    {
      file: "part4",
      lecture: "L6",
      idPrefix: "l6-"
    },
    {
      file: "part5",
      lecture: "L7",
      idPrefix: "l7-"
    },
    {
      file: "part6",
      lecture: "L9",
      idPrefix: "l9-"
    },
    {
      file: "part7",
      lecture: "L10",
      idPrefix: "l10-"
    },
    {
      file: "part8",
      lecture: "L11",
      idPrefix: "l11-"
    }
  ],
  widgetPacks: [
    "./widgets/example",
    "./widgets/fa"
  ],
  slideBudgetMB: 7,
  maxHtmlMB: 16,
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
    sha256: "56b46586275002c10cdaa512f38283189f7d29962ab4e63070723e2648157b05",
    approved: "/Users/rishit/Coding/study-notes/subjects/toc-plan/course-plan.json"
  },
  checks: {
    registry: {
      "part1.md": [
        "l1-computation-and-finite-automata",
        "l1-basic-notation",
        "l1-infinite-sets-proofs-closures",
        "l1-dfa-formal-definition",
        "l1-complement-dfa"
      ],
      "part2.md": [
        "l4-non-determinism-in-finite-automata",
        "l4-nfa-formal-definition"
      ],
      "part3.md": [
        "l5-equivalence-of-nfa-and-dfa",
        "l5-subset-construction",
        "l5-epsilon-closure"
      ],
      "part4.md": [
        "l6-regular-expressions",
        "l6-regular-operations",
        "l6-re-formal-definition",
        "l6-re-identities"
      ],
      "part5.md": [
        "l7-regular-expressions-and-their-equivalenc",
        "l7-re-to-nfa",
        "l7-gnfa",
        "l7-state-elimination"
      ],
      "part6.md": [
        "l9-closure-under-regular-operations",
        "l9-closure-regular-operations",
        "l9-complement-intersection",
        "l9-reversal-homomorphism"
      ],
      "part7.md": [
        "l10-minimization-of-dfa",
        "l10-state-equivalence",
        "l10-minimization-algorithm"
      ],
      "part8.md": [
        "l11-non-regular-languages",
        "l11-pumping-lemma",
        "l11-non-regular-proofs"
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
