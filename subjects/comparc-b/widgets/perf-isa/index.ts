// The perf-isa widget pack (PROPOSAL.md sections 2.1 to 2.5): cpu-time,
// weighted-cpi, amdahl, mips-encoder, ieee754. index.ts exports WIDGETS;
// keys.ts beside it exports the preset checks; logic.check.ts runs in
// publish.ts. Every entry uses anchor "": a widget appears only where a
// ":::widget" block places it. weighted-cpi is also used on page B: the pack
// can be copied there unchanged (defaults.ts picks the page's no keys preset).
import type { WidgetDef } from "@notes/widgets/packs/types";
import CpuTime, { slotTitle as cpuTitle } from "./CpuTime";
import WeightedCpi, { slotTitle as cpiTitle } from "./WeightedCpi";
import Amdahl, { slotTitle as amdahlTitle } from "./Amdahl";
import MipsEncoder, { slotTitle as mipsTitle } from "./MipsEncoder";
import Ieee754, { slotTitle as ieeeTitle } from "./Ieee754";
import { AMD, CPI, CPU, IEEE, MIPS } from "./strings";

export const WIDGETS: WidgetDef[] = [
  { id: "cpu-time", title: CPU.title, blurb: CPU.blurb, anchor: "", Component: CpuTime, slotTitle: cpuTitle },
  { id: "weighted-cpi", title: CPI.title, blurb: CPI.blurb, anchor: "", Component: WeightedCpi, slotTitle: cpiTitle },
  { id: "amdahl", title: AMD.title, blurb: AMD.blurb, anchor: "", Component: Amdahl, slotTitle: amdahlTitle },
  { id: "mips-encoder", title: MIPS.title, blurb: MIPS.blurb, anchor: "", Component: MipsEncoder, slotTitle: mipsTitle },
  { id: "ieee754", title: IEEE.title, blurb: IEEE.blurb, anchor: "", Component: Ieee754, slotTitle: ieeeTitle },
];
