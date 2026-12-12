// The example widget pack: a folder named in config.widgetPacks. index.ts
// exports WIDGETS (one WidgetDef per widget); keys.ts beside it exports the
// preset checks; every *.check.ts here runs in publish.ts. Every entry uses
// anchor "": a widget appears only where a ":::widget" block places it.
import type { WidgetDef } from "@notes/widgets/packs/types";
import WeightedAverage, { slotTitle as weightedAverageTitle } from "./WeightedAverage";

export const WIDGETS: WidgetDef[] = [
  {
    id: "weighted-average",
    title: "Weighted average calculator",
    blurb: "Enter values with weights and follow each step of the weighted average.",
    anchor: "",
    Component: WeightedAverage,
    slotTitle: weightedAverageTitle,
  },
];
