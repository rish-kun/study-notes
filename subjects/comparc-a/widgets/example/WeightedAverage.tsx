// The example widget: a weighted average with every step shown. It reads its
// preset ("items=80:2,90:1 digits=2") on mount and again whenever a "#try:"
// link sends a new one (seq changes). Shared controls come from the app
// through "@notes/..." (vite.config.js resolves it to the app's src).
import { useEffect, useRef } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { NumField, Stat, TextField } from "@notes/widgets/ui";
import { parseItems, weightedAverage } from "./logic";
import "./example.css";

const DEFAULT_ITEMS = "80:2,90:1,70:1";

function fromPreset(p: WidgetPreset): { text: string; digits: number } {
  const d = p.digits !== undefined && /^\d$/.test(p.digits) ? Math.min(4, +p.digits) : 2;
  return { text: p.items || DEFAULT_ITEMS, digits: d };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return p.items ? "Weighted average of your values" : undefined;
}

export default function WeightedAverage({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example (UX round 3)
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setS(fromPreset(preset));
  }, [seq, preset]);

  const items = parseItems(s.text);
  const r = items ? weightedAverage(items) : null;
  const f = (n: number) => n.toFixed(s.digits);

  return (
    <div className="w-root">
      <div className="w-controls">
        <TextField
          label="Values with weights (value:weight, comma separated)"
          value={s.text}
          onChange={(text) => setS((prev) => ({ ...prev, text }))}
          error={items ? undefined : "Write values as 80:2, 90:1 (a bare number weighs 1)."}
          onReset={() => setS((prev) => ({ ...prev, text: DEFAULT_ITEMS }))}
        />
        <NumField label="Decimal places" value={s.digits} min={0} max={4} step={1} onChange={(digits) => setS((prev) => ({ ...prev, digits }))} />
      </div>
      {items && r && (
        <>
          <ol className="w-work w-ex-steps">
            <li>
              Multiply each value by its weight: {items.map((it) => `${it.value} x ${it.weight} = ${f(it.value * it.weight)}`).join(", ")}.
            </li>
            <li>
              Add the products: {f(r.sum)}. Add the weights: {f(r.weights)}.
            </li>
            <li>Divide: {r.avg === null ? "the weights add up to 0, so there is no average." : `${f(r.sum)} / ${f(r.weights)} = ${f(r.avg)}.`}</li>
          </ol>
          <div className="w-stats">
            <Stat label="Weighted average" value={r.avg === null ? "none" : f(r.avg)} />
            <Stat label="Total weight" value={f(r.weights)} />
          </div>
        </>
      )}
    </div>
  );
}
