// Preset channel between links and widget instances. Frozen after the scaffold.
//
// A widget instance is addressed by its DOM id. The page passes the preset of
// the :::widget line as `initial`; a "#try:" link calls sendPreset() with the
// preset from its target. A widget applies `preset` on mount and again every
// time `seq` changes.
//
// The preset a widget receives is always the instance's own initial preset with
// the sent preset laid over it, so keys that lock an instance (for example
// `algos` or `tab`) stay in force unless the link names them itself.

import { useCallback, useMemo, useSyncExternalStore } from 'react';

export type WidgetPreset = Record<string, string>;

export interface WidgetProps {
  preset: WidgetPreset;
  seq: number; // changes whenever a new preset arrives; 0 means "only the initial preset"
  domId: string;
}

// Accepts "a=1&b=2", "?a=1&b=2" and "a=1 b=2". Values may be URI encoded. A
// token without "=" or with an empty key is ignored. Later keys win.
export function parseParams(s: string): WidgetPreset {
  const out: WidgetPreset = {};
  const src = String(s || '').trim().replace(/^\?/, '');
  for (const tok of src.split(/[&\s]+/)) {
    if (!tok) continue;
    const eq = tok.indexOf('=');
    if (eq <= 0) continue;
    const key = decode(tok.slice(0, eq)).trim();
    if (!key) continue;
    out[key] = decode(tok.slice(eq + 1)).trim();
  }
  return out;
}

function decode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

interface Sent {
  preset: WidgetPreset;
  seq: number;
}

// The last preset sent to each instance. It is kept after delivery, so an
// instance that mounts later (for example inside a view opened afterwards)
// still receives it.
const sent = new Map<string, Sent>();
const listeners = new Map<string, Set<() => void>>();
let counter = 0;

export function sendPreset(domId: string, preset: WidgetPreset): void {
  counter += 1;
  sent.set(domId, { preset: { ...preset }, seq: counter });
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

export function usePreset(domId: string, initial: WidgetPreset): { preset: WidgetPreset; seq: number } {
  const sub = useCallback((fn: () => void) => subscribe(domId, fn), [domId]);
  const snap = useCallback(() => sent.get(domId) || null, [domId]);
  const last = useSyncExternalStore(sub, snap, snap);
  // `initial` usually comes from parsed content and is a new object on every
  // render of the parent; compare it by value.
  const initialKey = JSON.stringify(initial || {});
  return useMemo(() => {
    const base: WidgetPreset = JSON.parse(initialKey);
    return last ? { preset: { ...base, ...last.preset }, seq: last.seq } : { preset: base, seq: 0 };
  }, [initialKey, last]);
}
