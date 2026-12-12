// Project config of "Theory of Computation" (made by study-notes-site/scripts/new-project.ts).
// The web-app finds this file as ../notes.config.ts; NOTES_PROJECT_FILE=<path>
// picks another config. Every relative path resolves against this folder.
// Contract: web-app/projects/types.ts. Raise checks.minFigures and
// checks.minQuestions, and fill checks.registry and checks.verified, as the
// notes take shape (they are never loosened afterwards). Keep storagePrefix
// for every later edition of this page: readers' saved progress lives under it.
import type { ProjectConfig } from './web-app/projects/types.ts';

const config: ProjectConfig = {
  id: "toc-c",
  storagePrefix: "toccnotes",
  tmpPrefix: "toccnotes",
  pageTitle: "Theory of Computation Notes: Turing Machines, Computability and Complexity",
  docTitle: "Theory of Computation",
  output: {
    html: "TOC_Notes_C_TM_Computability_Complexity.html"
  },
  siteHome: "../",
  course: {
    id: "toc",
    name: "Theory of Computation",
    index: 2,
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
      id: "TM1",
      n: 1,
      label: "Turing Machine",
      title: "Turing Machine: A Mathematical Model",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Turing Machine.pdf",
        pages: 19,
        render: [1280, 720]
      }
    },
    {
      id: "TM2",
      n: 2,
      label: "Turing Machine 2",
      title: "Turing Machine: Configurations and Languages",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Turing Machine 2.pdf",
        pages: 11,
        render: [1280, 720]
      }
    },
    {
      id: "TM3",
      n: 3,
      label: "Variants of Turing Machine",
      title: "Multi-tape, Stack, Queue and Non-Deterministic TMs",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Variants of Turing Machine.pdf",
        pages: 32,
        render: [1280, 720]
      }
    },
    {
      id: "DC1",
      n: 1,
      label: "Decidability Turing Machine",
      title: "Decidability Properties of Regular and Context-Free Languages",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Decidability Turing Machine.pdf",
        pages: 14,
        render: [1280, 720]
      }
    },
    {
      id: "DC2",
      n: 2,
      label: "Closure Properties and Unrestricted Grammar",
      title: "Closure of Decidable and Recognizable Languages; Unrestricted Grammars",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Closure Properties and Unrestricted Grammar.pdf",
        pages: 13,
        render: [1280, 720]
      }
    },
    {
      id: "UD1",
      n: 1,
      label: "Undecidability",
      title: "Undecidability and the Halting Problem",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Undecidability.pdf",
        pages: 15,
        render: [1280, 720]
      }
    },
    {
      id: "UD2",
      n: 2,
      label: "Reductions",
      title: "Reductions",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Reductions.pdf",
        pages: 21,
        render: [1280, 720]
      }
    },
    {
      id: "UD3",
      n: 3,
      label: "Rices Theorem",
      title: "Property of Languages and Rice's Theorem",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Rices Theorem.pdf",
        pages: 9,
        render: [1280, 720]
      }
    },
    {
      id: "CX1",
      n: 1,
      label: "Computational Complexity Theory",
      title: "Time and Space Complexity, P, NP and Co-NP",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Computational Complexity Theoryewrfrr.pdf",
        pages: 18,
        render: [1280, 720]
      }
    },
    {
      id: "CX2",
      n: 2,
      label: "Np Completeness 1",
      title: "NP-Completeness",
      deck: {
        pdf: "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Np Completeness 1.pdf",
        pages: 15,
        render: [1280, 720]
      }
    }
  ],
  parts: [
    {
      file: "part20",
      lecture: "TM1",
      idPrefix: "tm1-"
    },
    {
      file: "part21",
      lecture: "TM2",
      idPrefix: "tm2-"
    },
    {
      file: "part22",
      lecture: "TM3",
      idPrefix: "tm3-"
    },
    {
      file: "part23",
      lecture: "DC1",
      idPrefix: "dc1-"
    },
    {
      file: "part24",
      lecture: "DC2",
      idPrefix: "dc2-"
    },
    {
      file: "part25",
      lecture: "UD1",
      idPrefix: "ud1-"
    },
    {
      file: "part26",
      lecture: "UD2",
      idPrefix: "ud2-"
    },
    {
      file: "part27",
      lecture: "UD3",
      idPrefix: "ud3-"
    },
    {
      file: "part28",
      lecture: "CX1",
      idPrefix: "cx1-"
    },
    {
      file: "part29",
      lecture: "CX2",
      idPrefix: "cx2-"
    }
  ],
  widgetPacks: [
    "./widgets/example",
    "./widgets/tm",
    "./widgets/complexity"
  ],
  slideBudgetMB: 8,
  maxHtmlMB: 18,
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
      "part20.md": [
        "tm1-turing-machine-a-mathematical-model",
        "tm1-formal-definition",
        "tm1-anbn-machine",
        "tm1-recognizable-decidable"
      ],
      "part21.md": [
        "tm2-turing-machine-configurations-and-langua",
        "tm2-configurations"
      ],
      "part22.md": [
        "tm3-multi-tape-stack-queue-and-non-determini",
        "tm3-multitape",
        "tm3-ntm",
        "tm3-ntm-equivalence"
      ],
      "part23.md": [
        "dc1-decidability-properties-of-regular-and-c",
        "dc1-universal-tm",
        "dc1-decidable-languages"
      ],
      "part24.md": [
        "dc2-closure-of-decidable-and-recognizable-la",
        "dc2-complement-theorem",
        "dc2-unrestricted-grammars"
      ],
      "part25.md": [
        "ud1-undecidability-and-the-halting-problem",
        "ud1-church-turing",
        "ud1-diagonalization",
        "ud1-atm-undecidable",
        "ud1-halting-problem"
      ],
      "part26.md": [
        "ud2-reductions",
        "ud2-mapping-reduction",
        "ud2-reduction-corollary"
      ],
      "part27.md": [
        "ud3-property-of-languages-and-rices-theorem",
        "ud3-rices-theorem"
      ],
      "part28.md": [
        "cx1-time-and-space-complexity-p-np-and-co-np",
        "cx1-p-and-np",
        "cx1-clique-certificate",
        "cx1-co-np"
      ],
      "part29.md": [
        "cx2-np-completeness",
        "cx2-np-complete",
        "cx2-sat-to-clique"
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
