// Answers that repeat in the same row of a recap table (UX round 1, finding 8).
//
// With "Hide answers in recaps" on, each ==answer== of a recap card is a
// blurred blank. The same answer can still show elsewhere in its row: a link
// in the Where column labelled "Round robin" beside the hidden "round robin",
// or "one switch" beside a hidden cycle count of 1. rowEchoes() finds those
// repeats in one table row and rewrites the row's cells:
//
//   echo      a run of plain text that repeats answer i (the same words, or a
//             small number written as a word); drawn blurred until blank i is
//             revealed
//   echolink  an internal link whose label names answer i (or is named by
//             it); drawn with a neutral label (the column name, else
//             "Where") until blank i is revealed
//
// Pure, no DOM and no app imports, so recapEcho.check.ts runs it with node.
// Render.tsx draws the two node types; the reveal state lives in its RowCtx.

import type { Inline } from './parser';

export type EchoNode =
  | { t: 'echo'; i: number; v: string }
  | { t: 'echolink'; i: number; href: string; c: Inline[]; label: string };
export type EchoInline = Inline | EchoNode | { t: 'strong' | 'em'; c: EchoInline[] };

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

function plain(inl: Inline[]): string {
  let s = '';
  for (const n of inl) {
    if ('v' in n && typeof n.v === 'string') s += n.v;
    else if ('c' in n && Array.isArray(n.c)) s += plain(n.c as Inline[]);
  }
  return s;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.;:()]+|[\s,.;:()]+$/g, '')
    .trim();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The pattern that finds answer `a` (normalised) in running text, or null when it is too short to tell. */
export function answerPattern(a: string): RegExp | null {
  if (!a) return null;
  const alts: string[] = [];
  if (/^\d+$/.test(a)) {
    alts.push(a);
    const n = Number(a);
    if (n < NUMBER_WORDS.length) alts.push(NUMBER_WORDS[n]);
  } else {
    // a word or phrase: at least four letters, so "a" or "of" never mask text
    if ((a.match(/[a-z]/g) || []).length < 4) return null;
    alts.push(a.split(' ').map(escape).join('\\s+'));
  }
  return new RegExp(`(?<![\\w-])(?:${alts.join('|')})(?![\\w-])`, 'gi');
}

/** The answers (clozes) of a row in reading order, normalised; the order is the blank index. */
export function rowAnswers(cells: Inline[][]): { c: Inline[]; text: string }[] {
  const out: { c: Inline[]; text: string }[] = [];
  const walk = (inl: Inline[]) => {
    for (const n of inl) {
      if (n.t === 'cloze') out.push({ c: n.c, text: norm(plain(n.c)) });
      else if ('c' in n && Array.isArray(n.c)) walk(n.c as Inline[]);
    }
  };
  for (const c of cells) walk(c);
  return out;
}

/**
 * Rewrites the cells of one recap table row so that text and link labels
 * repeating one of its hidden answers can be masked. `heads` are the column
 * names (plain text), used as the neutral link label. Returns null when the
 * row has no answers or nothing repeats (the row is drawn as it is).
 */
export function rowEchoes(cells: Inline[][], heads: string[] = []): { cells: EchoInline[][]; answers: Inline[][] } | null {
  const answers = rowAnswers(cells);
  if (!answers.length) return null;
  const pats = answers.map((a) => answerPattern(a.text));
  if (pats.every((p) => !p)) return null;
  let changed = false;

  // the first answer whose pattern matches at the earliest place in `v`
  const splitText = (v: string): EchoInline[] | null => {
    const out: EchoInline[] = [];
    let from = 0;
    for (;;) {
      let best: { at: number; len: number; i: number } | null = null;
      pats.forEach((p, i) => {
        if (!p) return;
        p.lastIndex = from;
        const m = p.exec(v);
        if (m && (!best || m.index < best.at)) best = { at: m.index, len: m[0].length, i };
      });
      if (!best) break;
      const b = best as { at: number; len: number; i: number };
      if (b.at > from) out.push({ t: 'text', v: v.slice(from, b.at) });
      out.push({ t: 'echo', i: b.i, v: v.slice(b.at, b.at + b.len) });
      from = b.at + b.len;
    }
    if (!out.length) return null;
    if (from < v.length) out.push({ t: 'text', v: v.slice(from) });
    return out;
  };

  // a link label names answer i: the label holds the answer, or the answer holds the label
  const linkAnswer = (label: string): number => {
    const l = norm(label);
    if (!l) return -1;
    for (let i = 0; i < answers.length; i++) {
      const p = pats[i];
      if (p) {
        p.lastIndex = 0;
        if (p.test(l)) return i;
      }
      const lp = answerPattern(l);
      if (lp && !/^\d+$/.test(l)) {
        lp.lastIndex = 0;
        if (lp.test(answers[i].text)) return i;
      }
    }
    return -1;
  };

  const walk = (inl: Inline[], col: number): EchoInline[] => {
    const out: EchoInline[] = [];
    for (const n of inl) {
      if (n.t === 'text') {
        const parts = splitText(n.v);
        if (parts) {
          changed = true;
          out.push(...parts);
        } else out.push(n);
      } else if (n.t === 'link' && n.href.startsWith('#') && n.href.length > 1) {
        const i = linkAnswer(plain(n.c));
        if (i !== -1) {
          changed = true;
          const head = (heads[col] || '').trim();
          out.push({ t: 'echolink', i, href: n.href, c: n.c, label: head && head.length <= 16 ? head : 'Where' });
        } else out.push(n);
      } else if (n.t === 'strong' || n.t === 'em') {
        out.push({ t: n.t, c: walk(n.c, col) });
      } else out.push(n);
    }
    return out;
  };

  const next = cells.map((c, col) => walk(c, col));
  return changed ? { cells: next, answers: answers.map((a) => a.c) } : null;
}
