// "In this section" landmarks (UX rounds 1 and 3), shared by the contents
// (Chrome.tsx) and the scrollspy (scrollspy.ts subSpy).
//
// A section's landmarks are its ### sub headings, then, when the section ends
// with a run of worked questions, a "Worked questions" landmark at the first
// of them (it is the active landmark from that question on). A section is
// given the list when it has at least two sub headings, or one sub heading
// and closing questions.

import { DOC } from './content';
import type { Inline } from './parser';

export interface Landmark {
  id: string; // DOM id: the sub heading, or the first closing question card
  inl: Inline[];
  questions?: number; // the "Worked questions" landmark: how many there are
}

export const LANDMARKS_BY_SEC: Record<string, Landmark[]> = {};

// blocks that do not end a run of questions (rules, hidden overview blocks)
const NEUTRAL = new Set(['hr', 'meta']);

for (const ch of DOC.chapters) {
  for (const s of ch.sections) {
    const list: Landmark[] = [];
    let heads = 0;
    for (const b of s.blocks) {
      if (b.t === 'heading' && b.level === 3 && b.id) {
        list.push({ id: b.id, inl: b.inl });
        heads++;
      }
    }
    // the closing run of questions: back from the end over questions and neutral blocks
    let first: string | null = null;
    let count = 0;
    let before: (typeof s.blocks)[number] | undefined;
    for (let i = s.blocks.length - 1; i >= 0; i--) {
      const b = s.blocks[i];
      if (b.t === 'qa') {
        if (b.bid) first = b.bid;
        count++;
      } else if (!NEUTRAL.has(b.t)) {
        before = b;
        break;
      }
    }
    // a sub heading right above the questions already leads to them
    if (before && before.t === 'heading' && before.level === 3 && before.id) first = null;
    if (first && count > 0) {
      list.push({ id: first, inl: [{ t: 'text', v: 'Worked questions' }], questions: count });
    }
    if (heads >= 2 || (heads >= 1 && first)) LANDMARKS_BY_SEC[s.id] = list;
  }
}
