// Made by vite.config.js (notesGraphs): components/Graph.tsx when a part file
// of the project has a :::graph, else components/GraphStub.tsx, which draws
// nothing (ratings/graphs/SPEC.md 9.4).
declare module 'virtual:notes-graphs' {
  import type { GraphBlock } from './lib/parser';
  export const GRAPHS_ON: boolean;
  export interface GraphFig {
    id: string;
    n?: number;
    graph?: GraphBlock;
  }
  export function GraphView(props: { fig: GraphFig; view: 'inline' | 'doc' | 'pin' | 'peek' | 'revise'; fitH?: number }): JSX.Element | null;
  export function graphWords(g: GraphBlock | undefined): string;
  export function GraphThumb(props: { fig: GraphFig }): JSX.Element | null;
  export function GraphColoursRow(): JSX.Element | null;
  export const GRAPH_HELP_ROWS: [string[], string[], string][];
  export function graphLink(id: string, set: Record<string, string>): boolean;
}
