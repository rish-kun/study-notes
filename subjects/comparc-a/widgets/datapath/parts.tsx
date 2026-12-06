// Small pieces shared by the widgets of the datapath pack.
import { useEffect, useRef } from "react";
import type { WidgetPreset } from "@notes/lib/widgetBus";
import { S } from "./strings";

/** Re-apply a preset whenever a "#try:" link sends a new one (seq changes). */
export function usePresetSeq(seq: number, preset: WidgetPreset, apply: (p: WidgetPreset) => void): void {
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    apply(preset);
  }, [seq, preset, apply]);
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
    <div className="w-player w-dp-player">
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

/** Bits split into groups of 4 from the right, for register contents. */
export function nibbles(bits: string): string {
  const out: string[] = [];
  for (let end = bits.length; end > 0; end -= 4) out.unshift(bits.slice(Math.max(0, end - 4), end));
  return out.join(" ");
}
