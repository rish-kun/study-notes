// Small pieces shared by the perf-isa widgets: preset state that follows
// "#try:" links, the slide example buttons, and a grouped bit pattern.
import { useEffect, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { WidgetPreset } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { COMMON } from "./strings";

/**
 * State built from the preset on mount and again whenever a new preset arrives
 * (seq changes). With the instance's domId, the state is also restored from
 * the last visit and saved while it differs from the example (UX round 3).
 */
export function usePresetState<T>(preset: WidgetPreset, seq: number, from: (p: WidgetPreset) => T, domId = ""): [T, Dispatch<SetStateAction<T>>] {
  const [s, setS] = useSavedState(domId, preset, seq, from);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setS(from(preset));
    // from is a module level function of each widget
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq, preset]);
  return [s, setS];
}

/** Buttons that load a slide example; the label is the slide key in upper case (L1-29). */
// Examples are named for people (finesse WG2): "Slide 21", not "L1-21". When
// every preset comes from one lecture, the group label names it once
// ("Examples from the Lecture 1 slides"); otherwise each button carries its lecture.
export function SlideExamples(props: { names: string[]; active: string | null; onPick: (name: string) => void }) {
  const lecs = Array.from(new Set(props.names.map((n) => /^l(\d+)-/i.exec(n)?.[1] || "")));
  const one = lecs.length === 1 && lecs[0] !== "" ? lecs[0] : "";
  const label = one ? COMMON.examplesLecture(one) : COMMON.examples;
  return (
    <div className="w-presets" role="group" aria-label={label}>
      <span className="w-label">{label}</span>
      {props.names.map((n) => (
        <button
          key={n}
          type="button"
          className={props.active === n ? "w-btn w-btn-on" : "w-btn"}
          aria-pressed={props.active === n}
          onClick={() => props.onPick(n)}
        >
          {COMMON.exampleLabel(n, !one)}
        </button>
      ))}
    </div>
  );
}

/** A bit pattern cut into groups, each group a separate run so the field borders show. */
export function Bits(props: { groups: string[]; label: string; names?: string[] }) {
  return (
    <span className="w-pi-bits w-mono" role="img" aria-label={props.label}>
      {props.groups.map((g, i) => (
        <span key={i} className="w-pi-bitgroup" title={props.names ? props.names[i] : undefined}>
          {g}
        </span>
      ))}
    </span>
  );
}

/** The preset name that the current state matches, for the pressed example button. */
export function matching<T>(table: Record<string, Record<string, string>>, state: T, toKeys: (s: T) => Record<string, string>): string | null {
  const now = toKeys(state);
  for (const [name, keys] of Object.entries(table)) {
    const ks = Object.keys(keys);
    if (ks.length === Object.keys(now).length && ks.every((k) => now[k] === keys[k])) return name;
  }
  return null;
}
