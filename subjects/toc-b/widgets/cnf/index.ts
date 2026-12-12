// The cnf widget pack: cnf-steps, the conversion of a grammar to Chomsky
// normal form stage by stage (L15-8 to L15-45, WRITING_BRIEF.md section 9).
// index.ts exports WIDGETS; keys.ts beside it exports the preset checks;
// logic.check.ts runs in publish.ts. The entry uses anchor "": the widget
// appears only where a ":::widget" block places it. Title and blurb come from
// strings.ts (draft wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import CnfSteps, { slotTitle } from "./CnfSteps";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [{ id: "cnf-steps", title: S.title, blurb: S.blurb, anchor: "", Component: CnfSteps, slotTitle }];
