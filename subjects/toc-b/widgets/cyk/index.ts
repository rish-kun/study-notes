// The cyk widget pack: cyk-table, the CYK algorithm on a CNF grammar
// (L16-17 to L16-33, WRITING_BRIEF.md section 9). index.ts exports WIDGETS;
// keys.ts beside it exports the preset checks; logic.check.ts runs in
// publish.ts. The entry uses anchor "": the widget appears only where a
// ":::widget" block places it. Title and blurb come from strings.ts (draft
// wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import CykTable, { slotTitle } from "./CykTable";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [{ id: "cyk-table", title: S.title, blurb: S.blurb, anchor: "", Component: CykTable, slotTitle }];
