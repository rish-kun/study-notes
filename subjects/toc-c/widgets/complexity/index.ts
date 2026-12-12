// The complexity widget pack: sat-clique, the 3SAT to Clique reduction of
// CX2-12 and CX2-13 (WRITING_BRIEF.md section 9). index.ts exports WIDGETS;
// keys.ts beside it exports the preset checks; logic.check.ts runs in
// publish.ts. The entry uses anchor "": the widget appears only where a
// ":::widget" block places it. Title and blurb come from strings.ts (draft
// wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import SatClique, { slotTitle } from "./SatClique";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [{ id: "sat-clique", title: S.title, blurb: S.blurb, anchor: "", Component: SatClique, slotTitle }];
