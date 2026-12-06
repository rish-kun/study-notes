// Small pieces shared by the widgets of the ilp pack.
import { useEffect, useId, useRef } from "react";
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
    <div className="w-player w-ilp-player">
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

/** The listing text area with its hint, error line and "Back to the slide listing". */
export function ListingArea(props: {
  value: string;
  onChange: (v: string) => void;
  hint: string;
  error: string | null;
  original: string;
  maxRows: number;
}) {
  const id = useId();
  return (
    <div className="w-field w-field-wide">
      <label className="w-label" htmlFor={id}>
        {S.common.listingLabel}
      </label>
      <textarea
        id={id}
        className="w-input w-mono w-ilp-area"
        rows={Math.min(props.maxRows, Math.max(3, props.value.split("\n").length))}
        spellCheck={false}
        autoComplete="off"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={`${id}-hint${props.error ? ` ${id}-err` : ""}`}
      />
      <div className="w-field-foot">
        {props.error ? (
          <p className="w-hint w-hint-warn" id={`${id}-err`} role="status">
            {props.error}
          </p>
        ) : null}
        <p className="w-hint" id={`${id}-hint`}>
          {props.hint}
        </p>
        {props.value !== props.original ? (
          <button type="button" className="w-btn w-btn-small" onClick={() => props.onChange(props.original)}>
            {S.common.resetListing}
          </button>
        ) : null}
      </div>
    </div>
  );
}
