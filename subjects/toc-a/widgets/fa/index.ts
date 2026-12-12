// The fa widget pack: fa-run (a DFA and NFA runner), subset-step (the subset
// construction move by move) and dfa-min (minimization by k-equivalence),
// for the machines of L1, L4, L5 and L10 (WRITING_BRIEF.md section 9).
// index.ts exports WIDGETS; keys.ts beside it exports the preset checks;
// logic.check.ts runs in publish.ts. Each entry uses anchor "": a widget
// appears only where a ":::widget" block places it. Titles and blurbs come
// from strings.ts (draft wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import FaRun, { slotTitle as runTitle } from "./FaRun";
import SubsetStep, { slotTitle as subsetTitle } from "./SubsetStep";
import DfaMin, { slotTitle as minTitle } from "./DfaMin";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [
  { id: "fa-run", title: S.run_.title, blurb: S.run_.blurb, anchor: "", Component: FaRun, slotTitle: runTitle },
  { id: "subset-step", title: S.sub.title, blurb: S.sub.blurb, anchor: "", Component: SubsetStep, slotTitle: subsetTitle },
  { id: "dfa-min", title: S.min.title, blurb: S.min.blurb, anchor: "", Component: DfaMin, slotTitle: minTitle },
];
