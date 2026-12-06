// The no keys preset of weighted-cpi depends on the page it is on (PROPOSAL.md
// section 1, rule 6): l1-31 on page A (decks L1 to L18), l21-48-pipe on page B
// (decks L21 to L42). The page is read from the active project config, which
// the build serves to any import ending in "project.config" (vite.config.js,
// activeProject), so the pack can be copied to page B unchanged.
import project from "@notes/../project.config";
import { CPI_DEFAULT_A, CPI_DEFAULT_B } from "./presets";

const lectures: { id: string }[] = ((project as unknown as { lectures?: { id: string }[] }).lectures) || [];
const has = (id: string) => lectures.some((l) => l.id === id);

export const CPI_PAGE_DEFAULT: string = has("L21") && !has("L1") ? CPI_DEFAULT_B : CPI_DEFAULT_A;
