// The swatch picker of the Aa panel (ratings/themes/SPEC.md 3.3 and 7): one
// choice of several as a radio group of swatches in a grid of `cols` columns,
// used by the Theme block (Chrome.tsx) and Slide colours (SlideTone.tsx).
//
// One tab stop: the chosen swatch has tabindex 0, the others -1. Right and
// Left move to the next and previous enabled swatch and wrap; Down and Up
// move one row when there is an enabled swatch there; Home and End go to the
// first and last. Moving chooses (the page restyles at once, which is the
// preview). Space and Enter choose the focused swatch (a button's own keys).
// A disabled swatch has aria-disabled, is skipped by the arrows and does
// nothing on click. The picture is aria-hidden; the accessible name is the
// visible label, or `name` when it is longer ("Match theme"). Nothing is
// announced on a change: the checked radio is the feedback. Styles in
// styles.css (.swatch-grid, .swatch-pick, .pick-swatch).

import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export interface SwatchItem<T extends string> {
  v: T;
  label: string; // under the swatch
  name?: string; // accessible name when it is longer than the label ("Match theme")
  tip: string; // title
  swatch: ReactNode; // the aria-hidden picture
  disabled?: boolean;
}

export function SwatchPicker<T extends string>({
  labelId,
  value,
  items,
  onPick,
  describedBy,
  cols = 4,
}: {
  labelId: string;
  value: T;
  items: SwatchItem<T>[];
  onPick: (v: T) => void;
  describedBy?: string;
  cols?: number;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = items.length;
  const checked = items.findIndex((it) => it.v === value);
  // the one tab stop: the chosen swatch, else the first enabled one
  const stop = checked >= 0 ? checked : items.findIndex((it) => !it.disabled);
  const enabled = (j: number) => j >= 0 && j < n && !items[j].disabled;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = refs.current.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const step = (d: 1 | -1) => {
      for (let k = 1; k < n; k++) {
        const j = (((i + d * k) % n) + n) % n;
        if (enabled(j)) return j;
      }
      return -1;
    };
    let j: number;
    switch (e.key) {
      case 'ArrowRight':
        j = step(1);
        break;
      case 'ArrowLeft':
        j = step(-1);
        break;
      case 'ArrowDown':
        j = enabled(i + cols) ? i + cols : -1;
        break;
      case 'ArrowUp':
        j = enabled(i - cols) ? i - cols : -1;
        break;
      case 'Home':
        j = items.findIndex((it) => !it.disabled);
        break;
      case 'End':
        j = n - 1;
        while (j >= 0 && !enabled(j)) j--;
        break;
      default:
        return;
    }
    // the keys of the group never scroll the panel, even with nowhere to go
    e.preventDefault();
    if (j < 0 || j === i) return;
    onPick(items[j].v);
    refs.current[j]?.focus();
  };

  return (
    <div className="swatch-grid" role="radiogroup" aria-labelledby={labelId} aria-describedby={describedBy} onKeyDown={onKeyDown}>
      {items.map((it, i) => (
        <button
          key={it.v}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          className="swatch-pick"
          role="radio"
          aria-checked={it.v === value}
          aria-disabled={it.disabled ? true : undefined}
          aria-label={it.name}
          tabIndex={i === stop ? 0 : -1}
          title={it.tip}
          onClick={() => {
            if (!it.disabled) onPick(it.v);
          }}
        >
          {it.swatch}
          <span className="swatch-label">{it.label}</span>
        </button>
      ))}
    </div>
  );
}
