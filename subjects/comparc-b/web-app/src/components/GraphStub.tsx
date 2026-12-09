// What "virtual:notes-graphs" (vite.config.js) gives a page whose part files
// have no :::graph: the names of components/Graph.tsx, drawing nothing, so
// the renderer, the expression compiler, the look store and styles/graphs.css
// stay out of the build (ratings/graphs/SPEC.md 9.4). Keep the names and the
// props in step with Graph.tsx (src/graphs.d.ts types both).

import type { GraphBlock } from '../lib/parser';

export const GRAPHS_ON = false;

export interface GraphFig {
  id: string;
  n?: number;
  graph?: GraphBlock;
}

export function GraphView(_: { fig: GraphFig; view: string; fitH?: number }) {
  return null;
}

export function GraphThumb(_: { fig: GraphFig }) {
  return null;
}

export function GraphColoursRow() {
  return null;
}

export const GRAPH_HELP_ROWS: [string[], string[], string][] = [];

export function graphWords(_g: GraphBlock | undefined): string {
  return '';
}

export function graphLink(_id: string, _set: Record<string, string>): boolean {
  return false;
}
