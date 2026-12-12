// A "#try:<widget>?<preset>" link in the address bar: a shared link opened
// in a new tab, an edited address, Back or Forward (TOC B QA: opening
// "#try:pda-run?preset=l21-0p1p&input=000111%23" restored the old reading
// place and left the widget at its default). CONTENT_FORMAT.md 6.1 says the
// target is "the placed widget, with these presets loaded", and an explicit
// hash wins over the remembered place (lib/scrollspy.ts), so the page does
// what a click on the link does: lib/scrollspy.ts lands on the instance the
// link layer would pick first and sends the preset (lib/widgetBus.ts).
//
// Pure, so tryHash.check.ts runs it with plain node.

import { parseParams } from './widgetBus.ts';
import type { WidgetPreset } from './widgetBus.ts';

// The motion debug parameters (lib/nav.ts) may follow the link in the hash.
const DEBUG_PART = /^(motion|slow|outline)=/i;
const WIDGET_ID = /^[A-Za-z0-9][\w-]*$/;

function decode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

export interface TryHash {
  widget: string;
  /** the preset as the link asks for it; values decoded once ("%23" is "#") */
  preset: WidgetPreset;
}

/**
 * The widget and preset of a "#try:" hash (with or without its "#"), or
 * null for any other hash. The hash is split on its raw "&" before anything
 * is decoded, so an encoded "&" or "#" in a value ("input=000111%23") stays
 * in that value, and each value is decoded exactly once. The "try:" prefix,
 * the widget id and the "?" may arrive percent encoded ("try%3Apda-run").
 */
export function tryFromHash(hash: string): TryHash | null {
  const raw = String(hash || '').replace(/^#/, '');
  const s = raw
    .split('&')
    .filter((p) => p && !DEBUG_PART.test(p))
    .join('&');
  let q = s.indexOf('?');
  let head = decode(q === -1 ? s : s.slice(0, q));
  let query = q === -1 ? '' : s.slice(q + 1);
  if (q === -1 && head.includes('?')) {
    // the "?" itself was encoded: the query was encoded with it
    q = head.indexOf('?');
    query = head.slice(q + 1);
    head = head.slice(0, q);
  }
  head = head.trim();
  if (!head.startsWith('try:')) return null;
  const widget = head.slice(4).trim();
  if (!WIDGET_ID.test(widget)) return null;
  return { widget, preset: parseParams(query) };
}

/**
 * The placement a "#try:" address lands on when its preset names one: the
 * first placement of the widget, in reading order, whose own :::widget keys
 * have that same `preset` (TOC QA: "#try:fa-run?preset=l1-mod3&input=1001"
 * landed on the first fa-run placement, so the mod 3 machine sat under the
 * "divisible by 4" card's heading and instructions). Undefined when the
 * address names no preset or no placement has it; the caller then takes the
 * click path's choice (content.ts trySlotCandidates).
 */
export function samePresetSlot<T extends { widget: string; params: Record<string, string> }>(slots: readonly T[], widget: string, preset: WidgetPreset): T | undefined {
  const want = (preset.preset || '').trim();
  if (!want) return undefined;
  return slots.find((s) => s.widget === widget && (s.params.preset || '').trim() === want);
}
