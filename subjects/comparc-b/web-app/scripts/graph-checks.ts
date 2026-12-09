// Graphs: the rules G1 to G17 (ratings/graphs/SPEC.md 8.4, with the user's
// decision of 2026-12-09: no second reader, so the spec's G18 and its
// verdict file are gone; an own graph is gated by its `why` and `from`
// fields, these rules and the writer's own check). Pure: the text of the part
// files, the slide keys and a few config values in, findings out.
// scripts/check-content.ts calls checkGraphs() on the part files in the order
// of config.parts and prints each finding with its rule id;
// scripts/publish.ts --qa-facts calls graphFacts(); graph-checks.check.ts
// tests every rule on scripts/fixtures/graphs/bad-graphs.md. Every rule is
// dormant while no part file has a :::graph (or its aliases chart and plot).
//
// G1  error  the block: ":::graph <id>" with at most layout=split|stack, no
//            {#id}; the id is [a-z][a-z0-9-]*, has the file's prefix and is no
//            other figure's; the body is a caption paragraph, at most one $$
//            block and exactly one ```graph fence, in that order, nothing else;
//            the fence is a JSON object of at most 4000 characters
//            (an alias :::chart or :::plot is a warning: write graph)
// G2  error  a field the spec does not define, at any level
// G3  error  a missing, malformed or contradictory field
// G4  error  an expression that does not compile (with its position); a
//            control character in a string (a single backslash before TeX)
// G5  error  `from` is neither "own" nor a slide of the slide index; a
//            "#fig:<id>?name=value" link to a figure that is not a graph, or
//            with a name that is not its parameter, or a value off its range or step
// G6  error  over a limit of SPEC 3.5 (5 hues or 6 ramp steps, 40 points,
//            3 sliders, 6 marks, 3 readouts, 4 presets, 4000 characters)
// G7  error  `why` missing, under 12 words, or a stock phrase
// G8  error  a slider that no series, mark or readout uses
// G9  error  at the authored values: a function with no value at more than 5
//            percent of its positions or wholly outside the y range; a data
//            point outside a fixed range; a point or vline mark outside x
// G10 warn   a slider that moves no series and no mark by 2 percent of the y
//            range from its min to its max (a readout alone does not count)
// G11 warn   no function series and six data values or fewer in all
// G12 warn   one function series, no slider, linear axes, a straight line
//            (within half a percent of the y range) or a constant
// G13 warn   more than one own graph in a "##" section, or more than
//            checks.maxOwnGraphs (default 3) in a part file
// G14 warn   the note of a graph with sliders names none of them; a hue word
//            in the caption or note that no series or mark has; in a ramp
//            graph any hue word but blue
// G15 read   a data graph whose y values stand (80 percent or more) in one
//            table of the same "##" section
// G16 read   a `why` that names no feature of a shape
// G17 warn   a graph that redraws a slide (`from`) not mapped to that slide
//            by its slide marker
//
// Run alone:
//   node web-app/scripts/graph-checks.ts [web-content/partN.md ...]
//        the rules on those files (default: every part file of the project)
//   node web-app/scripts/graph-checks.ts web-content/partN.md --table <id>
//        the data table the page shows for that graph at its authored
//        values: check every value the text reads off the graph

import { parseMarkdown, parseSlideSet, plainInline, parseInline } from '../src/lib/parser.ts';
import { LIMITS, authored, validateSpec } from '../src/lib/graphSpec.ts';
import type { GraphSpec } from '../src/lib/graphSpec.ts';
import { dataTable, model, valueAt } from '../src/lib/graphDraw.ts';
import { sampleXs } from '../src/lib/graphScale.ts';

export interface GraphFile {
  file: string; // as printed, for example "part1.md"
  text: string;
}

export interface GraphCtx {
  slideKeys?: Set<string> | null; // the slide index's keys; null: there is none (from is then checked for its grammar only)
  prefixOf?: Record<string, string>; // file to id prefix
  maxOwnGraphs?: number; // checks.maxOwnGraphs, default 3
  diagramIds?: Map<string, string>; // ids of :::diagram blocks, to where they are ("part2.md:40")
}

export interface GraphProblem {
  file: string;
  line: number;
  rule: string;
  level: 'error' | 'warn' | 'read';
  msg: string;
}

export interface GraphInfo {
  id: string;
  file: string;
  line: number; // the opener
  fenceLine: number; // the first line of the fence's JSON
  section: string; // the "##" heading above it
  sectionId: string; // its {#id}, '' when none
  spec: GraphSpec | null; // null when it does not parse or fails the structure test
  from: string;
  own: boolean;
  note: string; // the :::explain text, raw
  caption: string; // raw
  layout: string;
}

const RE_FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_DIR_OPEN = /^\s{0,3}:::+\s*([A-Za-z][\w-]*)\s*(.*)$/;
const RE_DIR_CLOSE = /^\s{0,3}:::+\s*$/;
const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RE_ANCHOR_END = /\s*\{#([^}]*)\}\s*$/;
const RE_SLIDES_IN = /\{\s*slides\s*:([^{}\n]*)\}/;
const RE_SLIDES_LONE = /^\s*\{\s*slides\s*:([^{}\n]*)\}\s*$/;
const RE_ID = /^[a-z][a-z0-9-]*$/;
const GRAPH_NAMES = new Set(['graph', 'chart', 'plot']);
const DIAGRAM_NAMES = new Set(['diagram', 'figure', 'fig']);

export const STOCK_WHY = [
  'visual aid',
  'to visualise',
  'to visualize',
  'for better understanding',
  'for a better understanding',
  'to make it clear',
  'to make it clearer',
  'to make it interesting',
  'for completeness',
  'to break up the text',
  'as an illustration',
  'to illustrate the concept',
];
export const SHAPE_WORDS = [
  'flatten', 'level', 'ceiling', 'limit', 'floor', 'peak', 'minimum', 'maximum', 'lowest', 'highest', 'dip', 'rise', 'fall', 'climb',
  'steep', 'knee', 'bend', 'cross', 'gap', 'widen', 'narrow', 'faster than', 'slower than', 'share', 'grows', 'shrinks', 'linear',
  'doubles', 'halves', 'saturate',
];
const HUE_WORDS = ['blue', 'red', 'green', 'amber', 'violet', 'grey', 'gray'];

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const words = (s: string) => s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
const plain = (s: string) => plainInline(parseInline(s)).replace(/\s+/g, ' ').trim();

/* ------------------------------------------------------------ the scan */

interface RawGraph {
  name: string; // as written (graph, chart, plot)
  id: string;
  tokens: string[];
  anchor: boolean;
  line: number; // 1 based
  body: string[];
  bodyStart: number; // line of the first body line
  closed: boolean;
}

interface Scan {
  graphs: RawGraph[];
  notes: Map<number, string>; // opener line to its :::explain text
  headings: { line: number; level: number; title: string; id: string }[];
  slideAt: { line: number; set: string[] | null }[]; // markers that apply, in order
  tables: { line: number; nums: number[] }[];
  diagrams: { id: string; line: number }[];
  links: { line: number; id: string; query: string }[];
}

function scanFile(text: string): Scan {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const out: Scan = { graphs: [], notes: new Map(), headings: [], slideAt: [], tables: [], diagrams: [], links: [] };
  let i = 0;
  let lastGraph: RawGraph | null = null;
  let table: { line: number; nums: number[] } | null = null;
  const endTable = () => {
    if (table) out.tables.push(table);
    table = null;
  };
  while (i < lines.length) {
    const line = lines[i];
    const fm = RE_FENCE.exec(line);
    if (fm) {
      endTable();
      const mark = fm[1].slice(0, 3);
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(mark)) i++;
      i++;
      lastGraph = null;
      continue;
    }
    const open = RE_DIR_OPEN.exec(line);
    if (open && !RE_DIR_CLOSE.test(line)) {
      endTable();
      const name = open[1].toLowerCase();
      const body: string[] = [];
      const start = i + 1;
      let j = i + 1;
      let inFence = false;
      let closed = false;
      while (j < lines.length) {
        const l = lines[j];
        if (RE_FENCE.test(l)) inFence = !inFence;
        if (!inFence) {
          if (RE_DIR_CLOSE.test(l)) {
            closed = true;
            break;
          }
          if (RE_DIR_OPEN.test(l)) break;
          const h = RE_HEADING.exec(l);
          if (h && h[1].length <= 2) break;
        }
        body.push(l);
        j++;
      }
      const argRaw = open[2];
      const anchor = RE_ANCHOR_END.test(argRaw);
      const arg = argRaw.replace(RE_ANCHOR_END, '').replace(RE_SLIDES_IN, '').trim();
      const tokens = arg.split(/\s+/).filter(Boolean);
      if (GRAPH_NAMES.has(name)) {
        lastGraph = { name, id: tokens[0] || '', tokens: tokens.slice(1), anchor, line: i + 1, body, bodyStart: start + 1, closed };
        out.graphs.push(lastGraph);
      } else {
        if (DIAGRAM_NAMES.has(name) && tokens[0]) out.diagrams.push({ id: tokens[0], line: i + 1 });
        if ((name === 'explain' || name === 'explanation') && lastGraph && !out.notes.has(lastGraph.line)) out.notes.set(lastGraph.line, body.join('\n'));
        lastGraph = null;
      }
      // links inside bodies count too
      body.forEach((l, k) => scanLinks(l, start + k + 1, out));
      i = closed ? j + 1 : j;
      continue;
    }
    if (line.trim() !== '') lastGraph = null;
    const h = RE_HEADING.exec(line);
    if (h) {
      endTable();
      const t = h[2];
      const id = RE_ANCHOR_END.exec(t)?.[1] || '';
      const sm = RE_SLIDES_IN.exec(t);
      if (sm) out.slideAt.push({ line: i + 1, set: parseSlideSet(sm[1]) });
      out.headings.push({ line: i + 1, level: h[1].length, title: plain(t.replace(RE_ANCHOR_END, '').replace(/\{\s*(?:slides|pin)\s*:[^{}]*\}/g, '')), id });
    } else {
      const lone = RE_SLIDES_LONE.exec(line);
      if (lone) out.slideAt.push({ line: i + 1, set: parseSlideSet(lone[1]) });
      if (line.trim().startsWith('|')) {
        if (!table) table = { line: i + 1, nums: [] };
        for (const m of line.replace(/`[^`]*`/g, '').matchAll(/-?\d+(?:\.\d+)?/g)) table.nums.push(Number(m[0]));
      } else endTable();
    }
    scanLinks(line, i + 1, out);
    i++;
  }
  endTable();
  return out;
}

function scanLinks(line: string, at: number, out: Scan) {
  const text = line.replace(/(`+)[\s\S]*?\1/g, '');
  for (const m of text.matchAll(/\]\(#fig:([a-z0-9-]+)\?([^)\s]*)\)/g)) out.links.push({ line: at, id: m[1], query: m[2] });
}

/* ------------------------------------------------------------ the rules */

/** Where a field named in a message stands in the fence, else the fence's first line. */
function lineOfField(msg: string, g: RawGraph, fenceAt: number, fence: string[]): number {
  const m = /"([^"]+)"/.exec(msg);
  if (m) {
    const k = fence.findIndex((l) => l.includes(`"${m[1]}"`));
    if (k !== -1) return fenceAt + k;
  }
  for (const f of msg.matchAll(/\b(x|y|series|params|parameters|marks|readouts|presets|why|from|colors|stack|aspect|digits)\b/g)) {
    const key = f[1] === 'parameters' ? 'params' : f[1];
    const k = fence.findIndex((l) => l.includes(`"${key}"`));
    if (k !== -1) return fenceAt + k;
  }
  return fenceAt || g.line;
}

/** The sample positions of a function series on its axis. */
function xsOf(spec: GraphSpec): number[] {
  const x = spec.x;
  return sampleXs({ min: x.min!, max: x.max!, scale: x.scale, snap: x.snap });
}

/** Values of every series at the sample (or data) positions, and the marks' values: what a slider can move. */
function picture(spec: GraphSpec, params: Record<string, number>): { series: number[][]; marks: number[] } {
  const m = model(spec, params);
  const xs = m.cats ? [] : xsOf(spec);
  return {
    series: m.series.map((s) => (s.at ? xs.map((v) => valueAt(s, v, params, m.xVar)) : s.pts.map((p) => p[1]))),
    marks: m.marks.map((k) => (k.kind === 'hline' ? k.yv ?? NaN : k.kind === 'vline' || k.kind === 'point' ? k.xv ?? NaN : NaN)),
  };
}

export function checkGraphs(files: GraphFile[], ctx: GraphCtx = {}): { problems: GraphProblem[]; graphs: GraphInfo[]; own: number } {
  const problems: GraphProblem[] = [];
  const graphs: GraphInfo[] = [];
  const scans = files.map((f) => ({ f, s: scanFile(f.text) }));
  if (!scans.some((x) => x.s.graphs.length)) {
    // links that set sliders still need a graph to set
    for (const { f, s } of scans) for (const l of s.links) problems.push({ file: f.file, line: l.line, rule: 'G5', level: 'error', msg: `"#fig:${l.id}?${l.query}" sets sliders, but no :::graph ${l.id} exists` });
    return { problems, graphs, own: 0 };
  }
  const maxOwn = ctx.maxOwnGraphs ?? 3;
  const seen = new Map<string, string>(ctx.diagramIds ? [...ctx.diagramIds] : []);
  for (const { f, s } of scans) for (const d of s.diagrams) if (!seen.has(d.id)) seen.set(d.id, `${f.file}:${d.line}`);
  const graphSeen = new Map<string, string>();

  for (const { f, s } of scans) {
    const add = (line: number, rule: string, level: GraphProblem['level'], msg: string) => problems.push({ file: f.file, line, rule, level, msg });
    const prefix = ctx.prefixOf?.[f.file] || '';
    const ownBySection = new Map<string, GraphInfo[]>();
    let ownInFile = 0;
    for (const g of s.graphs) {
      /* ---- G1: the opener */
      if (g.name !== 'graph') add(g.line, 'G1', 'warn', `:::${g.name} is read as :::graph; write :::graph`);
      if (!g.id) {
        add(g.line, 'G1', 'error', ':::graph without an id');
        continue;
      }
      if (!RE_ID.test(g.id)) add(g.line, 'G1', 'error', `graph id "${g.id}" must match [a-z][a-z0-9-]*`);
      if (prefix && !g.id.startsWith(prefix)) add(g.line, 'G1', 'error', `graph id "${g.id}" must start with "${prefix}", the prefix of ${f.file} (P1)`);
      if (g.anchor) add(g.line, 'G1', 'error', '"{#id}" is not allowed on :::graph: it is addressed as fig:<id>');
      let layout = '';
      for (const t of g.tokens) {
        const m = /^layout=(split|stack)$/.exec(t);
        if (m) layout = m[1];
        else add(g.line, 'G1', 'error', `:::graph option "${t}": the only option is layout=split or layout=stack`);
      }
      const where = seen.get(g.id) || graphSeen.get(g.id);
      if (where) add(g.line, 'G1', 'error', `figure id "${g.id}" is already used at ${where} (diagrams and graphs share one set of ids)`);
      graphSeen.set(g.id, `${f.file}:${g.line}`);
      if (!g.closed) add(g.line, 'G1', 'error', ':::graph has no closing ":::" line');

      /* ---- G1: the body */
      const fenceStart = g.body.findIndex((l) => RE_FENCE.test(l));
      const fenceLines: string[] = [];
      let fenceEnd = -1;
      if (fenceStart !== -1) {
        const mark = RE_FENCE.exec(g.body[fenceStart])![1].slice(0, 3);
        for (let k = fenceStart + 1; k < g.body.length; k++) {
          if (g.body[k].trim().startsWith(mark)) {
            fenceEnd = k;
            break;
          }
          fenceLines.push(g.body[k]);
        }
      }
      const fenceAt = fenceStart === -1 ? g.line : g.bodyStart + fenceStart + 1;
      const blocks = parseMarkdown(g.body.join('\n'));
      const kinds = blocks.map((b) => b.t);
      const codes = blocks.filter((b) => b.t === 'code');
      if (fenceStart === -1 || !codes.length) add(g.line, 'G1', 'error', 'the body needs one ```graph fence holding the spec as JSON');
      else {
        if (codes.length > 1) add(g.line, 'G1', 'error', `the body has ${codes.length} code fences; one \`\`\`graph fence only`);
        const lang = RE_FENCE.exec(g.body[fenceStart])![2];
        if (lang !== 'graph') add(fenceAt - 1, 'G1', 'error', `the fence's language word is "${lang || 'none'}"; write \`\`\`graph`);
        if (fenceEnd === -1) add(fenceAt - 1, 'G1', 'error', 'the graph fence is not closed');
      }
      if (!blocks.some((b) => b.t === 'p')) add(g.line, 'G1', 'error', 'the body starts with the caption: one paragraph');
      if (kinds.filter((k) => k === 'p').length > 1) add(g.line, 'G1', 'error', 'the caption is one paragraph (a blank line splits it in two)');
      if (kinds.filter((k) => k === 'math').length > 1) add(g.line, 'G1', 'error', 'at most one $$ block (the rule the graph plots)');
      const other = kinds.filter((k) => k !== 'p' && k !== 'math' && k !== 'code');
      if (other.length) add(g.line, 'G1', 'error', `the body holds a ${other[0]} block; only the caption, one $$ block and the fence belong there`);
      const order = kinds.map((k) => (k === 'p' ? 0 : k === 'math' ? 1 : 2));
      if (order.some((v, k) => k > 0 && v < order[k - 1])) add(g.line, 'G1', 'error', 'the body is in the order caption, $$ rule, then the fence');

      const src = fenceLines.join('\n');
      let raw: unknown = null;
      let parsed = false;
      if (fenceStart !== -1) {
        if (src.length > LIMITS.json) add(fenceAt, 'G6', 'error', `the spec has ${src.length} characters, at most ${LIMITS.json} (the part file stays readable)`);
        try {
          raw = JSON.parse(src);
          parsed = true;
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          const pos = /position (\d+)/.exec(msg);
          let line = fenceAt;
          if (pos) line = fenceAt + src.slice(0, Number(pos[1])).split('\n').length - 1;
          add(line, 'G1', 'error', `the graph fence is not JSON: ${msg}`);
        }
        if (parsed && !isObj(raw)) add(fenceAt, 'G1', 'error', 'the graph fence is not a JSON object');
      }
      const note = s.notes.get(g.line) || '';
      const capP = blocks.find((b) => b.t === 'p');
      const caption = g.body.slice(0, Math.max(0, fenceStart)).filter((l) => !l.trim().startsWith('$$')).join(' ');
      const sec = [...s.headings].reverse().find((h) => h.line < g.line && h.level <= 2);
      const info: GraphInfo = {
        id: g.id,
        file: f.file,
        line: g.line,
        fenceLine: fenceAt,
        section: sec ? sec.title : '(before the first heading)',
        sectionId: sec ? sec.id : '',
        spec: null,
        from: isObj(raw) && typeof raw.from === 'string' ? raw.from : '',
        own: isObj(raw) && raw.from === 'own',
        note,
        caption: capP && capP.t === 'p' ? caption : '',
        layout,
      };
      graphs.push(info);
      if (!isObj(raw)) continue;

      /* ---- G2, G3, G4, G6, G8: the structure (lib/graphSpec.ts, shared with the page) */
      const found = validateSpec(raw);
      for (const p of found) add(lineOfField(p.msg, g, fenceAt, fenceLines), p.rule, 'error', p.msg);
      const fieldLine = (k: string) => {
        const n = fenceLines.findIndex((l) => l.includes(`"${k}"`));
        return n === -1 ? fenceAt : fenceAt + n;
      };

      /* ---- G7: why */
      const why = typeof raw.why === 'string' ? raw.why : '';
      if (raw.why === undefined || !why.trim()) add(fenceAt, 'G7', 'error', '"why" is missing: one sentence of 12 words or more on what the reader sees in the graph that the text cannot show');
      else {
        if (words(why) < 12) add(fieldLine('why'), 'G7', 'error', `"why" has ${words(why)} words; at least 12, naming what the reader sees that the text, a table or a diagram cannot show`);
        const stock = STOCK_WHY.filter((p) => why.toLowerCase().includes(p));
        if (stock.length) add(fieldLine('why'), 'G7', 'error', `"why" holds the stock phrase "${stock[0]}": say what the reader sees, not that a picture helps`);
        /* ---- G16 */
        const low = why.toLowerCase();
        if (!SHAPE_WORDS.some((w) => low.includes(w))) add(fieldLine('why'), 'G16', 'read', `"why" names no feature of a shape (a ceiling, a lowest point, a crossover, a bend, a gap that widens, ...): it may describe the topic, not the picture`);
      }

      /* ---- G5: from */
      const from = typeof raw.from === 'string' ? raw.from : '';
      if (raw.from === undefined || !from.trim()) add(fenceAt, 'G5', 'error', '"from" is missing: "own", or the slide key whose chart this redraws ("L30-27")');
      else if (from !== 'own') {
        const set = parseSlideSet(from);
        if (!set || set.length !== 1) add(fieldLine('from'), 'G5', 'error', `"from": "${from}" is neither "own" nor one slide key such as "L30-27"`);
        else if (ctx.slideKeys && !ctx.slideKeys.has(set[0])) add(fieldLine('from'), 'G5', 'error', `"from": "${from}" names a slide that is not in web-content/slides/index.json`);
        else {
          /* ---- G17: the block is mapped to that slide */
          const marker = [...s.slideAt].reverse().find((m) => m.line < g.line);
          if (!marker || !marker.set || !marker.set.includes(set[0])) add(g.line, 'G17', 'warn', `the graph redraws ${set[0]} but its block is mapped to ${marker && marker.set ? marker.set.join(', ') || 'none' : 'no slide'}; put a {slides:${set[0]}} marker above it, or move it to that slide's passage`);
        }
      }
      if (found.length) continue; // the value rules need a spec the page can draw

      const spec = raw as unknown as GraphSpec;
      info.spec = spec;
      const params = authored(spec);
      const m = model(spec, params);
      const yr = m.yr;
      const ySpan = yr[1] - yr[0];
      const fixedY = spec.y.min !== undefined;

      /* ---- G9: the authored state */
      if (!m.cats) {
        const xs = xsOf(spec);
        for (const se of m.series) {
          if (se.at) {
            const inDomain = xs.filter((v) => !se.domain || (v >= se.domain[0] && v <= se.domain[1]));
            const vals = inDomain.map((v) => valueAt(se, v, params, m.xVar));
            const bad = vals.filter((v) => !Number.isFinite(v)).length;
            if (inDomain.length && bad / inDomain.length > 0.05) add(fieldLine(se.id), 'G9', 'error', `series "${se.id}" has no value at ${bad} of ${inDomain.length} positions at the authored values (a division by zero, a root of a negative, a log of 0 or less)`);
            const fin = vals.filter(Number.isFinite);
            if (fixedY && fin.length && fin.every((v) => v < yr[0] || v > yr[1])) add(fieldLine(se.id), 'G9', 'error', `series "${se.id}" lies wholly outside the y range ${yr[0]} to ${yr[1]} at the authored values`);
          } else {
            for (const p of se.pts) {
              if (p[0] < spec.x.min! || p[0] > spec.x.max!) add(fieldLine(se.id), 'G9', 'error', `series "${se.id}": the point at x = ${p[0]} is outside the x range ${spec.x.min} to ${spec.x.max}`);
              else if (fixedY && Number.isFinite(p[1]) && (p[1] < yr[0] || p[1] > yr[1])) add(fieldLine(se.id), 'G9', 'error', `series "${se.id}": the point (${p[0]}, ${p[1]}) is outside the y range ${yr[0]} to ${yr[1]}`);
            }
          }
        }
        for (const k of m.marks) {
          if ((k.kind === 'point' || k.kind === 'vline') && k.xv !== undefined && (!Number.isFinite(k.xv) || k.xv < spec.x.min! || k.xv > spec.x.max!)) add(fieldLine(k.kind), 'G9', 'error', `the ${k.kind} mark at x = ${k.xv} is outside the x range ${spec.x.min} to ${spec.x.max}`);
        }
      } else if (fixedY) {
        for (const se of m.series) for (const p of se.pts) if (Number.isFinite(p[1]) && (p[1] < yr[0] || (m.stack ? p[1] + p[2] : p[1]) > yr[1])) add(fieldLine(se.id), 'G9', 'error', `series "${se.id}": the value ${p[1]} for ${m.cats[p[0]]} is outside the y range ${yr[0]} to ${yr[1]}`);
      }

      /* ---- G10: sliders that change nothing on the plot */
      const xSpan = m.cats ? 1 : spec.x.max! - spec.x.min!;
      for (const p of spec.params || []) {
        const lo = picture(spec, { ...params, [p.name]: p.min });
        const hi = picture(spec, { ...params, [p.name]: p.max });
        let moved = false;
        lo.series.forEach((vals, k) =>
          vals.forEach((v, j) => {
            const w = hi.series[k][j];
            if (Number.isFinite(v) !== Number.isFinite(w) || (Number.isFinite(v) && Math.abs(v - w) >= 0.02 * ySpan)) moved = true;
          }),
        );
        lo.marks.forEach((v, k) => {
          const w = hi.marks[k];
          const span = m.marks[k].kind === 'hline' ? ySpan : xSpan;
          if (Number.isFinite(v) !== Number.isFinite(w) || (Number.isFinite(v) && Math.abs(v - w) >= 0.02 * span)) moved = true;
        });
        if (!moved) add(fieldLine(p.name), 'G10', 'warn', `the slider "${p.name}" moves no series and no mark by 2 percent of the y range from ${p.min} to ${p.max}; a slider whose effect is not the lesson is decoration`);
      }

      /* ---- G11: few values */
      const fnCount = m.series.filter((x) => x.at).length;
      const dataValues = m.series.reduce((n, x) => n + (x.at ? 0 : x.pts.filter((q) => Number.isFinite(q[1])).length), 0);
      if (!fnCount && dataValues <= 6) add(fenceAt, 'G11', 'warn', `${dataValues} data values in all: a sentence or a small table says this (answer it in the hand-in when it redraws a slide's chart)`);

      /* ---- G12: a straight line */
      const linear = (a?: string) => !a || a === 'linear';
      if (fnCount === 1 && m.series.length === 1 && !(spec.params || []).length && !m.cats && linear(spec.x.scale) && linear(spec.y.scale)) {
        const xs = xsOf(spec);
        const se = m.series[0];
        const vals = xs.map((v) => valueAt(se, v, params, m.xVar));
        const fin = vals.map((v, j) => [xs[j], v]).filter((q) => Number.isFinite(q[1]));
        if (fin.length >= 2) {
          const [ax, ay] = fin[0];
          const [bx, by] = fin[fin.length - 1];
          const dev = Math.max(...fin.map(([x, y]) => Math.abs(y - (ay + ((by - ay) * (x - ax)) / (bx - ax || 1)))));
          const span = fixedY ? ySpan : Math.max(1e-12, Math.max(...fin.map((q) => q[1])) - Math.min(...fin.map((q) => q[1])));
          if (dev <= 0.005 * (fixedY ? ySpan : span) || fin.every((q) => q[1] === fin[0][1])) add(fenceAt, 'G12', 'warn', 'one straight line (or a constant): say the proportion in words, or give the formula');
        }
      }

      /* ---- G13: density of own graphs */
      if (info.own) {
        ownInFile++;
        const key = sec ? `${sec.line}` : '0';
        ownBySection.set(key, [...(ownBySection.get(key) || []), info]);
      }

      /* ---- G14: the note and the hue words */
      const noteLow = plain(note).toLowerCase();
      if ((spec.params || []).length) {
        const named = (spec.params || []).some((p) => {
          if (noteLow.includes(plain(p.label).toLowerCase())) return true;
          if (new RegExp(String.raw`\$[^$]*(?<![A-Za-z\\])${p.name}(?![A-Za-z])[^$]*\$`).test(note)) return true;
          return p.name.length > 1 && new RegExp(String.raw`\b${p.name}\b`).test(note);
        });
        if (!named) add(g.line, 'G14', 'warn', `the note of "${g.id}" names none of its sliders (${(spec.params || []).map((p) => p.name).join(', ')}): give one move to make and what to watch`);
      }
      const has = new Set<string>(m.series.map((x) => (m.ramp ? 'blue' : x.color)));
      for (const k of m.marks) if (k.kind !== 'point' && k.kind !== 'text') has.add(k.color || 'grey');
      if (has.has('grey')) has.add('gray');
      const textLow = `${caption} ${note}`.replace(/\$[^$]*\$/g, ' ').toLowerCase();
      for (const w of HUE_WORDS) {
        if (!new RegExp(String.raw`\b${w}\b`).test(textLow)) continue;
        if (m.ramp && w !== 'blue') add(g.line, 'G14', 'warn', `"${w}" in the caption or note of a ramp graph: its lines are steps of one blue; say "a stronger line" and name each line by its label`);
        else if (!has.has(w)) add(g.line, 'G14', 'warn', `"${w}" in the caption or note, but no series or mark of "${g.id}" is ${w}; name each line by its label`);
      }

      /* ---- G15: a graph that repeats a table */
      if (!fnCount && dataValues) {
        const ys = m.series.flatMap((x) => x.pts.map((q) => q[1]).filter(Number.isFinite));
        const secEnd = s.headings.find((h) => h.line > g.line && h.level <= 2)?.line ?? Infinity;
        const secStart = sec ? sec.line : 0;
        for (const t of s.tables) {
          if (t.line < secStart || t.line > secEnd) continue;
          const inT = ys.filter((v) => t.nums.some((n) => Math.abs(n - v) < 1e-9)).length;
          if (inT / ys.length >= 0.8) {
            add(g.line, 'G15', 'read', `${Math.round((100 * inT) / ys.length)} percent of the graph's values stand in the table at line ${t.line}: say in the hand-in which of the two carries the lesson`);
            break;
          }
        }
      }
    }
    // G13
    for (const list of ownBySection.values()) {
      if (list.length > 1) for (const gi of list.slice(1)) add(gi.line, 'G13', 'warn', `${list.length} own graphs in the section "${gi.section}" (at most one): graphs as a habit`);
    }
    if (ownInFile > maxOwn) add(s.graphs[0]?.line ?? 0, 'G13', 'warn', `${ownInFile} own graphs in ${f.file}, more than checks.maxOwnGraphs (${maxOwn})`);
  }

  /* ---- G5: links that set sliders */
  const byId = new Map(graphs.map((g) => [g.id, g] as const));
  for (const { f, s } of scans) {
    for (const l of s.links) {
      const add = (msg: string) => problems.push({ file: f.file, line: l.line, rule: 'G5', level: 'error', msg });
      const g = byId.get(l.id);
      if (!g) {
        add(`"#fig:${l.id}?${l.query}" sets sliders, but ${l.id} is not a :::graph`);
        continue;
      }
      if (!g.spec) continue; // its own problems are reported at the graph
      for (const tok of l.query.split('&')) {
        const eq = tok.indexOf('=');
        const name = eq > 0 ? tok.slice(0, eq) : tok;
        const val = eq > 0 ? tok.slice(eq + 1) : '';
        const p = (g.spec.params || []).find((q) => q.name === name);
        if (!p) {
          add(`"#fig:${l.id}?${l.query}": "${name}" is not a slider of ${l.id}${(g.spec.params || []).length ? ` (${(g.spec.params || []).map((q) => q.name).join(', ')})` : ', which has none'}`);
          continue;
        }
        const v = Number(val);
        if (val.trim() === '' || !Number.isFinite(v)) add(`"#fig:${l.id}?${l.query}": ${name}=${val} is not a number`);
        else if (v < p.min - 1e-9 || v > p.max + 1e-9) add(`"#fig:${l.id}?${l.query}": ${name}=${val} is outside ${p.min} to ${p.max}`);
        else if (Math.abs((v - p.min) / p.step - Math.round((v - p.min) / p.step)) > 1e-6) add(`"#fig:${l.id}?${l.query}": ${name}=${val} is not on a step of ${p.step}`);
      }
    }
  }
  return { problems, graphs, own: graphs.filter((g) => g.own).length };
}

/* ------------------------------------------------------------ helpers for the callers */

/** The data table of a graph at its authored values, as text lines (--table). */
export function tableLines(spec: GraphSpec): string[] {
  const t = dataTable(model(spec, authored(spec)));
  const head = [plain(t.xHead), ...t.heads.map((h) => `${plain(h)}${t.unit ? ` (${t.unit})` : ''}`)];
  const rows = t.rows.map((r) => [r.name, ...r.cells]);
  const w = head.map((h, k) => Math.max(h.length, ...rows.map((r) => r[k].length)));
  const line = (cells: string[]) => cells.map((c, k) => (k ? c.padStart(w[k]) : c.padEnd(w[k]))).join('  ');
  return [t.caption, line(head), ...rows.map(line)];
}

/** The graph line of publish.ts --qa-facts: <gfn>, <gdata>, <gbars>, <gpin>, or null without graphs. */
export function graphFacts(files: GraphFile[]): string | null {
  const { graphs } = checkGraphs(files);
  const ok = graphs.filter((g) => g.spec);
  if (!graphs.length) return null;
  const fn = ok.find((g) => g.spec!.series.some((s) => s.fn !== undefined) && (g.spec!.params || []).length);
  const data = ok.find((g) => g.spec!.series.length >= 2 && g.spec!.series.every((s) => s.data !== undefined) && !g.spec!.x.categories);
  const bars = ok.find((g) => !!g.spec!.x.categories);
  // a graph kept beside a passage by a {pin:} marker, and the heading of that passage
  let pin = '';
  for (const f of files) {
    const lines = f.text.split('\n');
    lines.forEach((l, k) => {
      if (pin) return;
      for (const m of l.matchAll(/\{\s*pin\s*:\s*([a-z][a-z0-9-]*)\s*\}/g)) {
        const g = ok.find((x) => x.id === m[1]);
        if (!g) continue;
        let head = '';
        for (let j = k; j >= 0 && !head; j--) {
          const h = RE_HEADING.exec(lines[j]);
          if (h) head = RE_ANCHOR_END.exec(h[2])?.[1] || plain(h[2]);
        }
        pin = `${g.id} under #${head}`;
      }
    });
  }
  const parts = [`${graphs.length} graph(s), ${graphs.filter((g) => g.own).length} own`];
  parts.push(`<gfn> ${fn ? fn.id : 'none'}`, `<gdata> ${data ? data.id : 'none'}`, `<gbars> ${bars ? bars.id : 'none'}`, `<gpin> ${pin || 'none'}`);
  return parts.join('; ');
}

/* ------------------------------------------------------------ run alone */

// import.meta.main: a path compare fails under /tmp, which is /private/tmp on macOS
if (import.meta.main) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const args = process.argv.slice(2);
  const at = args.indexOf('--table');
  const want = at === -1 ? '' : args[at + 1] || '';
  const named = args.filter((a, k) => !a.startsWith('--') && !(at !== -1 && k === at + 1));
  let files: GraphFile[];
  let ctx: GraphCtx = {};
  if (named.length) files = named.map((p) => ({ file: path.basename(p), text: fs.readFileSync(p, 'utf8') }));
  else {
    const { default: project, projectEnv } = await import('./active-project.ts');
    files = project.parts.map((p) => `${p.file}.md`).filter((f) => fs.existsSync(path.join(projectEnv.content, f))).map((f) => ({ file: f, text: fs.readFileSync(path.join(projectEnv.content, f), 'utf8') }));
    const idx = path.join(projectEnv.content, 'slides', 'index.json');
    const order = fs.existsSync(idx) ? (JSON.parse(fs.readFileSync(idx, 'utf8')).order as string[] | undefined) : undefined;
    ctx = { slideKeys: Array.isArray(order) ? new Set(order) : null, prefixOf: Object.fromEntries(project.parts.map((p) => [`${p.file}.md`, p.idPrefix])), maxOwnGraphs: (project.checks as { maxOwnGraphs?: number } | undefined)?.maxOwnGraphs };
  }
  const r = checkGraphs(files, ctx);
  if (want) {
    const g = r.graphs.find((x) => x.id === want);
    if (!g) {
      console.log(`no graph "${want}" in ${files.map((f) => f.file).join(', ')}`);
      process.exit(1);
    }
    if (!g.spec) {
      console.log(`graph "${want}" cannot be drawn; fix its errors first`);
      process.exitCode = 1;
    } else console.log(tableLines(g.spec).join('\n'));
  }
  for (const p of r.problems) console.log(`${p.level === 'error' ? 'ERROR' : p.level === 'warn' ? 'warn ' : 'read '} web-content/${p.file}:${p.line}: ${p.msg} (${p.rule})`);
  const errs = r.problems.filter((p) => p.level === 'error').length;
  console.log(`graph-checks: ${r.graphs.length} graph(s) (${r.own} own), ${errs} errors, ${r.problems.filter((p) => p.level === 'warn').length} warnings, ${r.problems.filter((p) => p.level === 'read').length} read items`);
  if (!want) process.exitCode = errs ? 1 : 0;
}
