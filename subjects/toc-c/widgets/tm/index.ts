// The tm widget pack: tm-run, a Turing machine runner for the machines of
// TM1, TM2 and TM3 (WRITING_BRIEF.md section 9). index.ts exports WIDGETS;
// keys.ts beside it exports the preset checks; logic.check.ts runs in
// publish.ts. The entry uses anchor "": the widget appears only where a
// ":::widget" block places it. Title and blurb come from strings.ts (draft
// wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import TmRun, { slotTitle } from "./TmRun";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [{ id: "tm-run", title: S.title, blurb: S.blurb, anchor: "", Component: TmRun, slotTitle }];
