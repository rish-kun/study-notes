// Which page the pack is built into, so a shared widget placed with no keys
// shows a slide of its own page (proposal section 1, rule 6): page A holds
// L1 to L18, page B starts at L21. The build hands every import of
// "project.config" a plain data copy of the active config (vite.config.js),
// so the pack folder can be copied to page B unchanged.
import project from "@notes/project.config";

const lectures: { id: string }[] = ((project as { lectures?: { id: string }[] }) || {}).lectures || [];

export const PAGE_B = lectures.some((l) => l.id === "L21");

/** The preset a widget shows when it is placed with no keys. */
export const DEFAULT_PRESET = {
  "datapath-timing": PAGE_B ? "l21-47" : "l13-28",
  "pipeline-diagram": PAGE_B ? "l21-4" : "l18-42",
};
