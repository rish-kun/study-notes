// Live titles of widget instances, keyed by the instance's DOM id. A widget
// whose title depends on what it is showing (a simulator that switches
// between a trace view and a comparison view) publishes its title here; the slot header in Widgets.tsx reads
// it. widgetBus.ts stays as it is.

import { useCallback, useSyncExternalStore } from "react";

const titles = new Map<string, string>();
const listeners = new Map<string, Set<() => void>>();

export function setInstanceTitle(domId: string, title: string | null): void {
  const prev = titles.get(domId) ?? null;
  if (prev === title) return;
  if (title === null) titles.delete(domId);
  else titles.set(domId, title);
  const subs = listeners.get(domId);
  if (subs) subs.forEach((fn) => fn());
}

function subscribe(domId: string, fn: () => void): () => void {
  let subs = listeners.get(domId);
  if (!subs) {
    subs = new Set();
    listeners.set(domId, subs);
  }
  subs.add(fn);
  return () => {
    subs!.delete(fn);
    if (subs!.size === 0) listeners.delete(domId);
  };
}

/** The title an instance has published, or null when it has published none. */
export function useInstanceTitle(domId: string): string | null {
  const sub = useCallback((fn: () => void) => subscribe(domId, fn), [domId]);
  const snap = useCallback(() => titles.get(domId) ?? null, [domId]);
  return useSyncExternalStore(sub, snap, snap);
}
