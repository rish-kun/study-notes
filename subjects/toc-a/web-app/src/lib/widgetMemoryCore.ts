// The pure parts of lib/widgetMemory.ts (UX rounds 3 and 4): the shape test
// for a saved state, the choice to restore, the pruning of old entries and
// the writer that saves at once. No DOM and no app imports, so
// widgetMemoryCore.check.ts runs it with node.

export interface Entry {
  p: string; // the authored preset, as JSON
  s: unknown; // the state
  t: number; // when it was saved
}

/** A saved value fits the widget's current state shape (same keys and value kinds; null fits a number or a string). */
export function sameShape(a: unknown, b: unknown): boolean {
  if (a === null || b === null) return a === b || ['number', 'string'].includes(typeof (a === null ? b : a));
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && (b.length === 0 || a.every((x) => sameShape(x, b[0])));
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object') return true;
  const ka = Object.keys(a as object).sort();
  const kb = Object.keys(b as object).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && sameShape((a as any)[k], (b as any)[k]));
}

/** The state to start from: the saved one when it was saved for this authored preset, no link preset arrived, and it still fits; else null (start from the example). */
export function pickRestore<T>(e: Entry | undefined, authoredKey: string, seq: number, example: T): T | null {
  if (seq !== 0 || !e || e.p !== authoredKey || !sameShape(e.s, example)) return null;
  return e.s as T;
}

/** Keeps the `max` most recently saved entries (in place). */
export function prune(saved: Record<string, Entry>, max: number): void {
  const keys = Object.keys(saved).sort((a, b) => (saved[b].t || 0) - (saved[a].t || 0));
  for (const k of keys.slice(max)) delete saved[k];
}

/**
 * A writer that saves at once: schedule() writes in a microtask (so the
 * changes of one commit are written together, before any reload can begin),
 * and flush() writes a pending change synchronously (page hide, unload).
 */
export function createWriter(write: () => void): { schedule: () => void; flush: () => void; pending: () => boolean } {
  let due = false;
  const flush = () => {
    if (!due) return;
    due = false;
    write();
  };
  return {
    schedule() {
      if (due) return;
      due = true;
      queueMicrotask(flush);
    },
    flush,
    pending: () => due,
  };
}
