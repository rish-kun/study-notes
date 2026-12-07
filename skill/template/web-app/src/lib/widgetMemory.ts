// Recent widget inputs, kept per instance across reloads (UX round 3, item E).
//
// A widget builds its state from its preset (fromPreset). useSavedState()
// replaces that first useState: on load it brings back the instance's last
// state when it was saved for the same authored preset, and saves the state
// whenever it differs from the example the instance shows (the authored
// preset, or the one a "#try:" link sent). A link preset still replaces the
// state as before (each widget's own seq handling), and becomes the example.
// The frame of the instance (components/Widgets.tsx) shows "Reset example"
// while the state differs, and says when it brought last inputs back.
//
// Stored in "<storagePrefix>:widgets:v1" as { [domId]: { p, s, t } }: p the
// authored preset as JSON, s the state, t the time (the 40 most recent are
// kept). A saved state whose shape no longer matches the widget's (a newer
// build) is ignored, so a widget never starts from data it cannot read.
//
// Round 4: a change is written at once (a microtask after the widget commits
// it), not after a debounce, and anything pending is flushed when the page is
// hidden or left, so a reload right after an edit keeps it. The pure parts
// are in widgetMemoryCore.ts (self-checked by widgetMemoryCore.check.ts).

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { STORE_PREFIX, createStore, readJSON, writeJSON } from './store';
import type { WidgetPreset } from './widgetBus';
import { createWriter, pickRestore, prune, sameShape } from './widgetMemoryCore';
import type { Entry } from './widgetMemoryCore';

export { sameShape };

const KEY = `${STORE_PREFIX}:widgets:v1`;
const MAX = 40;

const saved: Record<string, Entry> = (() => {
  const v = readJSON(KEY);
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, Entry>) : {};
})();

const writer = createWriter(() => {
  prune(saved, MAX);
  writeJSON(KEY, saved);
});
const writeSoon = writer.schedule;
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', writer.flush);
  window.addEventListener('beforeunload', writer.flush);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') writer.flush();
  });
}

/* ---------------------------------------------------------- frame state */

// The authored preset of each mounted instance (Widgets.tsx sets it).
const authored = new Map<string, string>();
export function setAuthoredPreset(domId: string, initial: WidgetPreset): void {
  authored.set(domId, JSON.stringify(initial || {}));
}

/** 'restored': last inputs brought back on load; 'changed': differs from the example; undefined: shows the example. */
export type WidgetMemo = 'restored' | 'changed' | undefined;
const status = createStore<Record<string, WidgetMemo>>({});
const resetFns = new Map<string, () => void>();

export function useWidgetMemo(domId: string): WidgetMemo {
  return useSyncExternalStore(status.subscribe, () => status.get()[domId], () => undefined);
}

/** "Reset example" in the frame: the example the instance shows, and its saved inputs forgotten. */
export function resetWidget(domId: string): void {
  resetFns.get(domId)?.();
}

function setStatus(domId: string, v: WidgetMemo) {
  if (status.get()[domId] === v) return;
  status.set((s) => ({ ...s, [domId]: v }));
}

/* ----------------------------------------------------------------- hook */

/**
 * The widget's state: like useState(() => from(preset)), but restored from the
 * last visit and saved while it differs from the example. The widget keeps
 * its own handling of new presets (seq); `seq` here only tells whether the
 * preset on mount came from a link (then nothing is restored).
 */
export function useSavedState<T>(domId: string, preset: WidgetPreset, seq: number, from: (p: WidgetPreset) => T): [T, Dispatch<SetStateAction<T>>] {
  const presetKey = JSON.stringify(preset || {});
  const example = useMemo(() => from(JSON.parse(presetKey)), [presetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const exampleJson = useMemo(() => JSON.stringify(example), [example]);
  const restored = useRef(false);
  const [s, setS] = useState<T>(() => {
    const back = domId ? pickRestore(saved[domId], authored.get(domId) ?? presetKey, seq, example) : null;
    if (back !== null) {
      restored.current = JSON.stringify(back) !== exampleJson;
      return back;
    }
    return example;
  });

  useEffect(() => {
    if (!domId) return;
    resetFns.set(domId, () => {
      restored.current = false;
      setS(from(JSON.parse(presetKey)));
    });
    return () => {
      resetFns.delete(domId);
    };
  }, [domId, presetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!domId) return;
    const json = JSON.stringify(s);
    if (json === exampleJson) {
      restored.current = false;
      setStatus(domId, undefined);
      if (saved[domId]) {
        delete saved[domId];
        writeSoon();
      }
      return;
    }
    setStatus(domId, restored.current ? 'restored' : 'changed');
    saved[domId] = { p: authored.get(domId) ?? presetKey, s, t: Date.now() };
    writeSoon();
  }, [domId, s, exampleJson, presetKey]);

  return [s, setS];
}
