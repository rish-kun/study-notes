// Small pieces shared by the widgets of the memory-branch pack: preset state
// that follows "#try:" links, the slide example buttons, and the step player.
import { useEffect, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { WidgetPreset } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { fill } from "./logic";
import { S } from "./strings";

/** State built from the preset on mount and again whenever a new preset arrives (seq changes). */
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

// A preset name ("l25-21a") as its lecture and slide ("25", "21a").
const presetParts = (n: string) => /^l(\d+)-(\d+[a-z]?)$/i.exec(n);

/**
 * Buttons that load a slide example, named for people (finesse WG2): "Slide
 * 14" under "Examples from the Lecture 25 slides" when every preset comes from
 * one lecture, else "L25 slide 14" under "Slide examples".
 */
export function SlideExamples(props: { names: string[]; active: string | null; onPick: (name: string) => void }) {
  const lecs = Array.from(new Set(props.names.map((n) => presetParts(n)?.[1] || "")));
  const one = lecs.length === 1 && lecs[0] !== "" ? lecs[0] : "";
  const label = one ? fill(S.common.examplesLecture, { lecture: one }) : S.common.examples;
  const name = (n: string) => {
    const m = presetParts(n);
    if (!m) return n.toUpperCase();
    return fill(one ? S.common.exampleLabel : S.common.exampleLabelLecture, { lecture: m[1], slide: m[2].toLowerCase() });
  };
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
          {name(n)}
        </button>
      ))}
    </div>
  );
}

/**
 * Start, Back, Next and End for a stepper. The buttons stay focusable at
 * either end (aria-disabled, not disabled), so keyboard focus is never lost.
 */
export function Player(props: { step: number; max: number; onStep: (n: number) => void; status: string }) {
  const { step, max, onStep } = props;
  const btn = (label: string, to: number, off: boolean, primary = false) => (
    <button
      type="button"
      className={primary ? "w-btn w-btn-primary" : "w-btn"}
      aria-disabled={off || undefined}
      onClick={() => {
        if (!off) onStep(to);
      }}
    >
      {label}
    </button>
  );
  return (
    <div className="w-player w-mb-player">
      <div className="w-btns" role="group" aria-label={S.common.stepControls}>
        {btn(S.common.start, 0, step <= 0)}
        {btn(S.common.back, step - 1, step <= 0)}
        {btn(S.common.next, step + 1, step >= max, true)}
        {btn(S.common.end, max, step >= max)}
      </div>
      <span className="w-step-count" role="status">
        {props.status}
      </span>
    </div>
  );
}

/** A bit pattern cut into named fields, each a separate run so the borders show. Empty fields are left out. */
export function Fields(props: { parts: { name: string; bits: string }[]; label: string }) {
  return (
    <span className="w-mb-fields w-mono" role="img" aria-label={props.label}>
      {props.parts
        .filter((p) => p.bits.length > 0)
        .map((p, i) => (
          <span key={i} className="w-mb-field">
            <span className="w-mb-field-bits">{p.bits}</span>
            <span className="w-mb-field-name">{p.name}</span>
          </span>
        ))}
    </span>
  );
}

/** The slide example whose state equals the current one (compared by `sig`), for the pressed example button. */
export function activePreset<T>(names: string[], now: T, from: (p: WidgetPreset) => T, sig: (s: T) => string): string | null {
  const cur = sig(now);
  for (const name of names) if (sig(from({ preset: name })) === cur) return name;
  return null;
}
