// The memory-branch widget pack (spec: /tmp/comparc-widgets/PROPOSAL.md,
// sections 3.1 to 3.4): branch-predictor, cache-address, cache-trace,
// cache-performance. index.ts exports WIDGETS; keys.ts beside it exports the
// preset checks; logic.check.ts runs in publish.ts. Every entry uses anchor
// "": a widget appears only where a ":::widget" block places it. Titles and
// blurbs come from strings.ts (draft wording owned by the writers).
import type { WidgetDef } from "@notes/widgets/packs/types";
import BranchPredictor, { slotTitle as bpTitle } from "./BranchPredictor";
import CacheAddress from "./CacheAddress";
import CacheTrace from "./CacheTrace";
import CachePerformance, { slotTitle as perfTitle } from "./CachePerformance";
import { S } from "./strings";

export const WIDGETS: WidgetDef[] = [
  { id: "branch-predictor", title: S.bp.title, blurb: S.bp.blurb, anchor: "", Component: BranchPredictor, slotTitle: bpTitle },
  { id: "cache-address", title: S.addr.title, blurb: S.addr.blurb, anchor: "", Component: CacheAddress },
  { id: "cache-trace", title: S.trace.title, blurb: S.trace.blurb, anchor: "", Component: CacheTrace },
  { id: "cache-performance", title: S.perf.title, blurb: S.perf.blurb, anchor: "", Component: CachePerformance, slotTitle: perfTitle },
];
