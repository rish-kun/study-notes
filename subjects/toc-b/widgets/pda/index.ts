// The pda widget pack: pda-run, a pushdown automaton runner for the machines
// of L17, L18 and L21 (WRITING_BRIEF.md section 9). index.ts exports WIDGETS;
// keys.ts beside it exports the preset checks; logic.check.ts runs in
// publish.ts. The entry uses anchor "": the widget appears only where a
// ":::widget" block places it. Title and blurb come from strings.ts (draft
// wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import PdaRun, { slotTitle } from "./PdaRun";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [{ id: "pda-run", title: S.title, blurb: S.blurb, anchor: "", Component: PdaRun, slotTitle }];
