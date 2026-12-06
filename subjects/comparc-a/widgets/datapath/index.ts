// The datapath widget pack (spec: /tmp/comparc-widgets/PROPOSAL.md, sections
// 2.6 to 2.10). index.ts exports WIDGETS; keys.ts beside it exports the preset
// checks; logic.check.ts runs in publish.ts. Every entry uses anchor "": a
// widget appears only where a ":::widget" block places it. Titles and blurbs
// come from strings.ts (draft wording owned by the writers).
// datapath-timing and pipeline-diagram are shared with page B: copy this
// folder unchanged; page.ts picks each page's default preset.
import type { WidgetDef } from "@notes/widgets/packs/types";
import DatapathTiming from "./DatapathTiming";
import MulticycleStepper from "./MulticycleStepper";
import PipelineDiagram from "./PipelineDiagram";
import TwosAdder from "./TwosAdder";
import MulDivStepper from "./MulDivStepper";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [
  { id: "datapath-timing", title: S.timing.title, blurb: S.timing.blurb, anchor: "", Component: DatapathTiming },
  { id: "multicycle-stepper", title: S.multicycle.title, blurb: S.multicycle.blurb, anchor: "", Component: MulticycleStepper },
  { id: "pipeline-diagram", title: S.pipeline.title, blurb: S.pipeline.blurb, anchor: "", Component: PipelineDiagram },
  { id: "twos-adder", title: S.adder.title, blurb: S.adder.blurb, anchor: "", Component: TwosAdder },
  { id: "mul-div-stepper", title: S.muldiv.title, blurb: S.muldiv.blurb, anchor: "", Component: MulDivStepper },
];
