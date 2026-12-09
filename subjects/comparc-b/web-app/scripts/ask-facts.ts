// The Ask AI lines of `publish.ts --qa-facts` (UI_ACCEPTANCE.md, checks 145
// on): the site wide settings key, the "Edit the prompt" link, and passages
// of this project's notes for the browser checks, each with the topic line
// the prompt must carry for it (src/lib/ask.ts valuesFor, rebuilt here from
// the part files the way src/lib/content.ts reads them), the number of slides
// mapped to it (the prompt names none of them; with one or more, and the
// slide image on, the prompt ends its context with IMAGE_LINE), and for some
// the exact {context} a given selection gets:
//   <askslide>  a paragraph with one mapped slide that has a title; also its
//               first sentence (a few words selected inside it get that
//               sentence as the surrounding text) and the context of that
//               whole sentence (the section's key idea, else the paragraph
//               before)
//   <asktwo>    a paragraph with two slides of one deck
//   <asknotes>  a notes only passage (no slide): a paragraph, else a recap,
//               a list or a table (notes only sections are often recaps)
//   <askmath>   a paragraph with inline maths followed by a display formula
//   <asktable>  a table with a header row; the context of words inside the
//               second cell of its first row (header row and that row)
//   <askquestion> a question with a worked solution; the context of the
//               solution's first paragraph selected whole (the question)
//   <askfigure> a figure with a note; the context of the note's first
//               sentence selected whole (the caption)
// The excerpts are made by the app's own serialiser (askCore.ts serialise)
// from a copy of the markup components/Render.tsx draws for each block, so
// they match the page as long as that markup does (check 152 compares).
// Plain node; reads files, writes nothing.

import fs from 'node:fs';
import path from 'node:path';
import { parseMarkdown, plainBlocks, plainInline } from '../src/lib/parser.ts';
import type { Block, Inline } from '../src/lib/parser.ts';
import { ATTACHED_LINE, BEFORE_MIN, IMAGE_LINE, SITE_PREFS_KEY, captionText, contextBlock, helperLink, plainPath, plainTitle, pointsAway, promptLink, serialise, topicOf, unpoint, usable } from '../src/lib/askCore.ts';
import type { AskValues, SNode } from '../src/lib/askCore.ts';
import { loadSlideIndex, loadSlideNotes, slideTitle } from './slide-audit.ts';
import type { ProjectConfig } from '../projects/types.ts';

interface Passage {
  bid: string;
  part: string;
  words: string;
  topic: string;
  slides: number;
  first: string;
  context?: string; // the exact {context} of the selection the line names
}

/* ------------------------------------------------ the markup, for serialise */

type Kid = El | SNode;
class El implements SNode {
  nodeType = 1;
  nodeName: string;
  childNodes: SNode[];
  attrs: Record<string, string>;
  classList: { contains(c: string): boolean };
  constructor(tag: string, attrs: Record<string, string> = {}, kids: Kid[] = []) {
    this.nodeName = tag.toUpperCase();
    this.attrs = attrs;
    this.childNodes = kids;
    const cls = (attrs.class || '').split(/\s+/).filter(Boolean);
    this.classList = { contains: (c: string) => cls.includes(c) };
  }
  get textContent(): string {
    return this.childNodes.map((c) => c.textContent || '').join('');
  }
  getAttribute(n: string) {
    return n in this.attrs ? this.attrs[n] : null;
  }
}
const tx = (v: string): SNode => ({ nodeType: 3, nodeName: '#text', childNodes: [], textContent: v });
const tex = (v: string) => new El('annotation', { encoding: 'application/x-tex' }, [tx(v)]);

// figure and question numbers, as content.ts gives them ({{fig:id}} reads "Figure 8")
interface Nums {
  fig: Map<string, number>;
  q: Map<string, number>;
}

const RE_LETTER = /^\(([a-z])\)\s+/;
function inlineNodes(inl: Inline[], nums: Nums): SNode[] {
  return inl.map((n): SNode => {
    switch (n.t) {
      case 'text':
        return tx(n.v);
      case 'code':
        return new El('code', {}, [tx(n.v)]);
      case 'math':
        return new El('span', { class: n.d ? 'math-inline-display' : 'math-inline' }, [tex(n.v)]);
      case 'strong':
      case 'em':
        return new El(n.t, {}, inlineNodes(n.c, nums));
      case 'link':
        return new El('a', {}, inlineNodes(n.c, nums));
      case 'ref': {
        const k = (n.kind === 'fig' ? nums.fig : nums.q).get(n.id);
        return new El('a', { class: 'xref xref-auto' }, [tx(n.kind === 'fig' ? (k ? `Figure ${k}` : 'Figure') : k ? `Question ${k}` : 'Question')]);
      }
      case 'cloze':
        return new El('span', { class: 'cloze is-hidden' }, [new El('span', { class: 'cloze-text', 'aria-hidden': 'true' }, inlineNodes(n.c, nums))]);
    }
  });
}

function blockNode(b: Block, nums: Nums): El | null {
  const kids = (bs: Block[]) => bs.map((x) => blockNode(x, nums)).filter((x): x is El => !!x);
  switch (b.t) {
    case 'p':
      return new El('p', {}, inlineNodes(b.inl, nums));
    case 'heading':
      return new El('p', { class: 'mini-heading' }, inlineNodes(b.inl, nums));
    case 'math':
      return new El('div', { class: 'math-block', 'aria-label': b.v }, [tex(b.v)]);
    case 'code':
      return new El('pre', { class: 'code-block', 'data-lang': b.lang || '' }, [new El('code', {}, [tx(b.v)])]);
    case 'list': {
      const idx = b.items.map((it) => {
        const f = it.inl[0];
        const m = f && f.t === 'text' ? RE_LETTER.exec(f.v) : null;
        return m ? m[1].charCodeAt(0) - 97 : -1;
      });
      const alpha = b.ordered && idx.length > 0 && idx[0] >= 0 && idx.every((v, k) => v === idx[0] + k) ? idx[0] : null;
      const items = b.items.map((it) => {
        let inl = it.inl;
        if (alpha !== null && inl[0] && inl[0].t === 'text') {
          const rest = inl[0].v.replace(RE_LETTER, '');
          inl = rest ? [{ t: 'text', v: rest }, ...inl.slice(1)] : inl.slice(1);
        }
        return new El('li', {}, [...inlineNodes(inl, nums), ...kids(it.children)]);
      });
      if (alpha !== null) return new El('ol', { class: 'ol-alpha', type: 'a', ...(alpha ? { start: String(alpha + 1) } : {}) }, items);
      return new El(b.ordered ? 'ol' : 'ul', b.ordered && b.start !== 1 ? { start: String(b.start) } : {}, items);
    }
    case 'table': {
      const row = (cells: { inl: Inline[] }[], tag: 'th' | 'td') => new El('tr', {}, cells.map((c) => new El(tag, {}, inlineNodes(c.inl, nums))));
      const head = b.head.some((c) => c.inl.length) ? [new El('thead', {}, [row(b.head, 'th')])] : [];
      return new El('table', {}, [...head, new El('tbody', {}, b.rows.map((r) => row(r, 'td')))]);
    }
    case 'callout':
      return new El('aside', { class: `callout callout-${b.kind}` }, [labelNode(b.titleInl, nums), ...kids(b.body)]);
    default:
      return null;
  }
}

// a callout's label line: "Key idea" and its title (left out of the excerpts, as ask.ts bodyOf does)
const labelNode = (titleInl: Inline[], nums: Nums) => new El('p', { class: 'callout-label' }, [new El('span', { class: 'callout-title' }, inlineNodes(titleInl, nums))]);
const frag = (kids: SNode[]): SNode => ({ nodeType: 11, nodeName: '#document-fragment', childNodes: kids, textContent: '' });
const ser = (n: SNode | null) => (n ? serialise(n) : '');
const flatSer = (n: SNode | null) => ser(n).replace(/\s+/g, ' ').trim();
const titleText = (inl: Inline[], nums: Nums) => flatSer(new El('span', {}, inlineNodes(inl, nums)));

// The context of a block in ordinary notes (ask.ts excerptsFor): the key idea
// of its section, else the nearest usable paragraph before it (four blocks back at most,
// none under BEFORE_MIN characters).
function notesExcerpt(els: Block[], i: number, nums: Nums): Partial<AskValues> {
  const isHead = (b: Block) => b.t === 'heading';
  let a = i;
  while (a > 0 && !isHead(els[a - 1])) a--;
  for (let k = a; k < els.length && !isHead(els[k]); k++) {
    const b = els[k];
    if (k === i || b.t !== 'callout' || b.kind !== 'keyidea') continue;
    const title = titleText(b.titleInl, nums);
    const body = flatSer(frag(b.body.map((x) => blockNode(x, nums)).filter((x): x is El => !!x)));
    const s = title && body ? `${title}: ${body}` : title || body;
    if (usable(s)) return { summary: unpoint(s) };
  }
  for (let k = i - 1, n = 0; k >= 0 && !isHead(els[k]) && n < 4; k--, n++) {
    const b = els[k];
    if (b.t !== 'p') continue;
    const s = flatSer(blockNode(b, nums));
    if (s.length >= BEFORE_MIN && usable(s)) return { before: unpoint(s) };
  }
  return {};
}

// a heading's text as the page's serialiser reads it (maths as TeX, code in backquotes)
function inlineText(inl: Inline[]): string {
  let s = '';
  for (const n of inl as (Inline & { v?: string; c?: Inline[]; d?: boolean })[]) {
    if (n.t === 'text') s += n.v;
    else if (n.t === 'code') s += '`' + n.v + '`';
    else if (n.t === 'math') s += '$' + n.v + '$';
    else if (n.c) s += inlineText(n.c);
  }
  return s.replace(/\s+/g, ' ').trim();
}

// the first sentence of a paragraph's plain text (as askCore.ts aroundText ends sentences)
function firstSentence(words: string): string {
  const t = words.replace(/\s+/g, ' ').trim();
  const m = /^.*?[.!?]["')\]]*(?=\s|$)/.exec(t);
  return m ? m[0] : t;
}

const hasMath = (inl: Inline[]): boolean => (inl as (Inline & { c?: Inline[] })[]).some((n) => n.t === 'math' || (!!n.c && hasMath(n.c)));
const clip = (s: string, n = 70) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '...';
};

export function askFacts(project: ProjectConfig, content: string): string[] {
  const out: string[] = [];
  const home = promptLink((project as { siteHome?: unknown }).siteHome, 'https:');
  out.push(
    `qa    ask AI: site key localStorage ${SITE_PREFS_KEY} (the assistant, the prompt and the slide image for every subject on the site: clear it with the prefix keys, and put the user's value back afterwards); "Edit the prompt" ${home ? `opens ${home} (config siteHome, over http or https only)` : 'none (no config siteHome: the line "This copy uses the standard prompt.")'}; the Study notes helper's install steps ${helperLink((project as { siteHome?: unknown }).siteHome, 'https:') || 'none (no config siteHome)'} (Aa, under "Attach the slide image", when the helper is not on the page)`,
  );
  const index = loadSlideIndex(content);
  const notes = loadSlideNotes(content);
  const slides = index ? index.slides : {};
  const sources = new Set((project.sources || []).map((s) => s.id));
  const isSource = (k: string) => sources.has(k.split('-')[0].toUpperCase());
  const lectures = new Map(project.lectures.map((l) => [l.id, l] as const));
  const course = project.course;
  const subject = (project.ui && project.ui.subject) || (course && course.name) || project.docTitle;
  out.push(
    `qa    ask AI every prompt: subject "${subject}"; no slide, lecture, part, figure or question number and no "Where it is from" (the context is "Topic: <topic>", then what the text needs: a question, a key idea or the paragraph before, a caption or a table header, and for a few words "Surrounding text, for context: "<the sentence>""; with the slide image on, a passage with a mapped slide ends it with the line "${IMAGE_LINE}" and data-ask-image names the slide; with the Study notes helper extension on the page the line reads "${ATTACHED_LINE}" and data-ask-attach is "helper")`,
  );

  // the parts, and the figure and question numbers content.ts gives (document order)
  const files: { p: (typeof project.parts)[number]; blocks: (Block & { sl?: string[]; aid?: string })[] }[] = [];
  for (const p of project.parts) {
    const f = path.join(content, `${p.file}.md`);
    if (fs.existsSync(f)) files.push({ p, blocks: parseMarkdown(fs.readFileSync(f, 'utf8')) as (Block & { sl?: string[]; aid?: string })[] });
  }
  const nums: Nums = { fig: new Map(), q: new Map() };
  for (const { blocks } of files) {
    for (const b of blocks) {
      if (b.t === 'figure') nums.fig.set(b.id, nums.fig.size + 1);
      else if (b.t === 'qa') nums.q.set(b.aid || '', nums.q.size + 1);
    }
  }

  const found: Record<string, Passage | null> = { askslide: null, asktwo: null, asknotes: null, askmath: null, asktable: null, askquestion: null, askfigure: null };
  let cur: string[] = [];
  let count0 = 0;
  for (const { p, blocks } of files) {
    const els = blocks.filter((b) => b.t !== 'terms');
    let chapter = '';
    let lecture = p.lecture;
    let section = '';
    let h4 = '';
    let carry: string[] | undefined;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.t === 'terms') {
        if (b.sl !== undefined) carry = b.sl;
        continue;
      }
      if (carry !== undefined) {
        if (b.sl === undefined) b.sl = carry;
        carry = undefined;
      }
      if (b.sl !== undefined) cur = b.sl.filter((k) => !!slides[k] && !isSource(k));
      if (b.t === 'heading' && b.level === 1) {
        chapter = b.text;
        const first = b.sl && b.sl[0] ? b.sl[0].split('-')[0].toUpperCase() : '';
        const src = (project.sources || []).find((s) => s.id === first);
        lecture = src ? src.unit : lectures.has(first) ? first : p.lecture;
        section = '';
        h4 = '';
        continue;
      }
      if (b.t === 'heading' && b.level === 2) {
        section = b.text;
        h4 = '';
        continue;
      }
      count0++;
      const bid = b.aid || `b${count0}`;
      if (b.t === 'heading') {
        h4 = inlineText(b.inl);
        continue;
      }
      if (!section) continue;
      const lec = lectures.get(lecture);
      const lecture0 = lec ? plainTitle(lec.title) : '';
      const path0 = plainPath([chapter, section, h4].filter(Boolean));
      const at = (words: string, extra: Partial<AskValues> | null = null): Passage => ({
        bid,
        part: `${p.file}.md`,
        words: clip(words),
        topic: topicOf(lecture0, path0),
        slides: cur.length,
        first: firstSentence(words),
        context: extra ? contextBlock({ lecture: lecture0, section: path0, ...extra, image: cur.length > 0 }) : undefined,
      });
      const k = els.indexOf(b);
      if (b.t === 'p') {
        const words = plainInline(b.inl);
        const long = words.split(/\s+/).length >= 12;
        const deck = cur.length ? slides[cur[0]].lec : '';
        if (!found.askslide && long && !hasMath(b.inl) && !pointsAway(firstSentence(words)) && cur.length === 1 && !/^slide\s+\d+$/i.test(slideTitle(slides[cur[0]], notes))) found.askslide = at(words, notesExcerpt(els, k, nums));
        if (!found.asktwo && long && cur.length === 2 && cur.every((k) => slides[k].lec === deck)) found.asktwo = at(words);
        const next = blocks[i + 1];
        if (!found.askmath && hasMath(b.inl) && next && next.t === 'math') found.askmath = at(words);
      }
      if (!found.asknotes && cur.length === 0 && (b.t === 'p' || b.t === 'recap' || b.t === 'list' || b.t === 'table')) {
        found.asknotes = at(b.t === 'p' ? plainInline(b.inl) : plainBlocks([b]));
      }
      if (!found.asktable && b.t === 'table' && b.head.some((c) => c.inl.length) && b.rows.length >= 2 && b.rows[0].length >= 2) {
        const t = blockNode(b, nums)!;
        const line = (tr: SNode) => unpoint(serialise(new El('table', {}, [tr])).split('\n')[0]).trim();
        const head = (t.childNodes[0] as El).childNodes[0];
        const row0 = (t.childNodes[1] as El).childNodes[0];
        found.asktable = at(b.head.map((c) => plainInline(c.inl)).join(' | '), { tableHead: line(head), tableRow: line(row0) });
      }
      if (!found.askquestion && b.t === 'qa' && b.question.length && b.solution && b.solution[0] && b.solution[0].t === 'p') {
        const body = unpoint(ser(frag(b.question.map((x) => blockNode(x, nums)).filter((x): x is El => !!x)))).trim();
        const title = unpoint(titleText(b.titleInl, nums));
        found.askquestion = at(b.title || plainBlocks(b.question), { question: (title ? title + '\n\n' : '') + body, inSolution: true });
      }
      if (!found.askfigure && b.t === 'figure' && b.explain && b.explain[0] && b.explain[0].t === 'p') {
        const cap = flatSer(new El('span', {}, inlineNodes(b.caption, nums)));
        const caption = cap ? captionText(cap) : '';
        if (caption) found.askfigure = at(b.captionText, { caption });
      }
    }
  }
  const SELECTED: Record<string, string> = {
    askslide: 'the first sentence selected whole',
    asktable: 'words inside the second cell of the first body row',
    askquestion: "the solution's first paragraph selected whole",
    askfigure: "the first paragraph of the figure's note selected whole",
  };
  for (const [name, x] of Object.entries(found)) {
    out.push(
      x
        ? `qa    ask AI <${name}> #${x.bid} (${x.part}) "${x.words}": topic "${x.topic}", ${x.slides ? `${x.slides} slide${x.slides === 1 ? '' : 's'} mapped (named nowhere in the prompt)` : 'no slide mapped'}${name === 'askslide' ? `; first sentence "${x.first}"` : ''}${x.context !== undefined ? `; {context} for ${SELECTED[name]}, slide image on: ${JSON.stringify(x.context)}` : ''}`
        : `qa    ask AI <${name}>: none in this project (report the checks that need it as not applicable)`,
    );
  }
  return out;
}
