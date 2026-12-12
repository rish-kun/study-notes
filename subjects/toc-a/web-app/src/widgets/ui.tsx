import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

/** Segmented control built on native radio inputs, so arrow keys and Tab work as usual. */
export function Seg<T extends string | number>(props: {
  label: string;
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (v: T) => void;
  hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="w-field w-seg-field">
      <legend className={props.hideLabel ? "w-sr" : "w-label"}>{props.label}</legend>
      <div className="w-seg">
        {props.options.map((o) => (
          <label key={String(o.value)} className="w-seg-opt">
            <input
              type="radio"
              name={name}
              checked={props.value === o.value}
              disabled={o.disabled}
              onChange={() => props.onChange(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Text input for lists of numbers and similar free text.
 * `error` is shown under the field in the warn style (for example "Ignored: x, 4.5").
 * `onReset` adds a button that restores the widget's default value; it shows
 * while there is an error or the field is empty, so a widget may pass it always.
 */
export function TextField(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  onReset?: () => void;
  resetLabel?: string;
  wide?: boolean;
  inputMode?: "numeric" | "text";
  maxLength?: number;
}) {
  const id = useId();
  const showReset = !!props.onReset && (!!props.error || props.value.trim() === "");
  const described = [props.error ? `${id}-err` : "", props.hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
  return (
    <div className={props.wide ? "w-field w-field-wide" : "w-field"}>
      <label className="w-label" htmlFor={id}>
        {props.label}
      </label>
      <input
        id={id}
        className="w-input w-mono"
        type="text"
        inputMode={props.inputMode ?? "numeric"}
        autoComplete="off"
        spellCheck={false}
        maxLength={props.maxLength}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={described || undefined}
      />
      {props.error || props.hint || showReset ? (
        <div className="w-field-foot">
          {props.error ? (
            <p className="w-hint w-hint-warn" id={`${id}-err`} role="status">
              {props.error}
            </p>
          ) : null}
          {props.hint ? (
            <p className="w-hint" id={`${id}-hint`}>
              {props.hint}
            </p>
          ) : null}
          {showReset ? (
            <button type="button" className="w-btn w-btn-small" onClick={props.onReset}>
              {props.resetLabel ?? "Reset"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** "Ignored: a, b" for the error line of a TextField, or undefined when nothing was ignored. */
export function ignoredText(ignored: string[]): string | undefined {
  if (ignored.length === 0) return undefined;
  const shown = ignored.slice(0, 6).join(", ");
  return `Ignored: ${shown}${ignored.length > 6 ? ` and ${ignored.length - 6} more` : ""}`;
}

/** Error line for a list of page numbers: what was ignored, and whether the last valid list is still shown. */
export function listError(text: string, ignored: string[], usable: boolean): string | undefined {
  if (text.trim() === "") return undefined;
  const ign = ignoredText(ignored);
  if (!usable) return `${ign ? `${ign}. ` : ""}No page numbers here, so the last valid string stays on screen.`;
  return ign ? `${ign}. Only whole numbers of 0 or more count.` : undefined;
}

/** Number input that keeps the raw text while typing and reports a clamped number. */
export function NumField(props: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  const id = useId();
  const [text, setText] = useState(String(props.value));
  const lastSent = useRef(props.value);
  useEffect(() => {
    if (props.value !== lastSent.current) {
      lastSent.current = props.value;
      setText(String(props.value));
    }
  }, [props.value]);
  const parsed = Number(text);
  const bad = text.trim() === "" || !Number.isFinite(parsed) || parsed < props.min || parsed > props.max;
  return (
    <div className="w-field">
      <label className="w-label" htmlFor={id}>
        {props.label}
        {props.unit ? <span className="w-unit"> ({props.unit})</span> : null}
      </label>
      <input
        id={id}
        className="w-input w-input-num w-mono"
        type="number"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={text}
        aria-invalid={bad || undefined}
        onChange={(e) => {
          const raw = e.target.value;
          setText(raw);
          const n = Number(raw);
          if (raw.trim() !== "" && Number.isFinite(n) && n >= props.min && n <= props.max) {
            lastSent.current = n;
            props.onChange(n);
          }
        }}
        onBlur={() => setText(String(lastSent.current))}
      />
      {bad ? (
        <p className="w-hint w-hint-warn">
          Enter a number from {props.min} to {props.max}
        </p>
      ) : null}
    </div>
  );
}

export function Check(props: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={props.disabled ? "w-check w-check-off" : "w-check"}>
      <input
        type="checkbox"
        checked={props.checked}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.target.checked)}
      />
      <span>{props.label}</span>
    </label>
  );
}

export function Stat(props: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="w-stat">
      <dt>{props.label}</dt>
      <dd>
        <span className="w-stat-value">{props.value}</span>
        {props.sub ? <span className="w-stat-sub">{props.sub}</span> : null}
      </dd>
    </div>
  );
}

/** Width of an element in CSS pixels, so SVG charts can be drawn 1:1 and stay legible on phones. */
export function useWidth(ref: RefObject<HTMLElement | null>, fallback: number): number {
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const next = Math.round(el.clientWidth);
      if (next > 0) setW(next);
    };
    read();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", read);
      return () => window.removeEventListener("resize", read);
    }
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}
