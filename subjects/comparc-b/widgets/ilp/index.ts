// The ilp widget pack (spec: /tmp/comparc-widgets/PROPOSAL.md, sections 3.5
// and 3.6). index.ts exports WIDGETS; keys.ts beside it exports the preset
// checks; logic.check.ts runs in publish.ts. Every entry uses anchor "": a
// widget appears only where a ":::widget" block places it. Titles and blurbs
// come from strings.ts (draft wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import LoopStalls from "./LoopStalls";
import Tomasulo from "./Tomasulo";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [
  { id: "loop-stalls", title: S.loop.title, blurb: S.loop.blurb, anchor: "", Component: LoopStalls },
  { id: "tomasulo", title: S.tomasulo.title, blurb: S.tomasulo.blurb, anchor: "", Component: Tomasulo },
];
