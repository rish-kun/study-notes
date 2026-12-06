// Self test grades per question, keyed by QuestionInfo.key (stable across
// renumbering, so a grade follows its question when content moves).
// Persisted under "<storagePrefix>:study:v1" (project config). When storage is blocked or full the
// grades still work for the session; nothing throws.

import { DOC } from './content';
import { createStore } from './store';
import type { Store } from './store';
import project from '../../project.config.ts';

export type Grade = 'got' | 'again';

const KEY = `${project.storagePrefix}:study:v1`;

function clean(src: unknown): Record<string, Grade> {
  const out: Record<string, Grade> = {};
  if (!src || typeof src !== 'object') return out;
  for (const [k, v] of Object.entries(src as Record<string, unknown>)) {
    if (v === 'got' || v === 'again') out[k] = v;
  }
  return out;
}

function load(): Record<string, Grade> {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const v = JSON.parse(raw);
    return clean(v && v.grades);
  } catch {
    return {};
  }
}

// False when the browser refused the last read or write (private mode with
// storage blocked, file:// policies, quota). The UI uses it for a short note.
export let studyPersistent = true;
try {
  const probe = `__${project.storagePrefix}_probe__`;
  window.localStorage.setItem(probe, '1');
  window.localStorage.removeItem(probe);
} catch {
  studyPersistent = false;
}

export const study: Store<{ grades: Record<string, Grade> }> = createStore<{ grades: Record<string, Grade> }>({
  grades: load(),
});

let applyingRemote = false;

study.subscribe(() => {
  if (applyingRemote) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ grades: study.get().grades }));
    studyPersistent = true;
  } catch {
    studyPersistent = false; // the session keeps its grades in memory
  }
});

// Another tab graded a question: follow it.
try {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    applyingRemote = true;
    try {
      study.set({ grades: load() });
    } finally {
      applyingRemote = false;
    }
  });
} catch {
  /* no window events (should not happen in the page) */
}

// Sets or clears (null) the grade of one question.
export function setGrade(key: string, g: Grade | null): void {
  study.set((s) => {
    const grades = { ...s.grades };
    if (g) grades[key] = g;
    else delete grades[key];
    return { grades };
  });
}

// Clears every grade (the Practice view asks for confirmation first).
export function resetGrades(): void {
  study.set({ grades: {} });
}

// Counts grades over the given question keys, or over every question in the
// notes when no keys are given. total is the number of questions counted.
export function gradeCounts(keys?: string[]): { got: number; again: number; total: number } {
  const grades = study.get().grades;
  const list = keys || DOC.questions.map((q) => q.key);
  let got = 0;
  let again = 0;
  for (const k of list) {
    if (grades[k] === 'got') got++;
    else if (grades[k] === 'again') again++;
  }
  return { got, again, total: list.length };
}
