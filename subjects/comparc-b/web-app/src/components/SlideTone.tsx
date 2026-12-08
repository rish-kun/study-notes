// Dark slides, the two controls (ratings/pdf-dark/final/SPEC.md 2.1, 2.4 and
// 5.4). Both read lib/slideTone.ts and draw nothing on a page without dark
// slides (no slides, or `slideDark: false` in the project config).
//
// SlideColoursRow is the "Slide colours" row of the Aa panel (Chrome.tsx),
// stacked like the Theme block above it so three text buttons fit at every
// text size: Match theme, Original, Dark. When the browser will not let the
// page read canvas pixels, the buttons are disabled and a line says so.
//
// SlideOrigToggle is "Original" on one slide: the slide card's tools
// (SlideRail.tsx), the large view's bar (SlidePeek.tsx) and the slides
// window's bar (SlideWindow.tsx). It shows only while slides are shown dark
// and the slide is not kept whole (a kept slide already is the original).
// Without onToggle it writes the notes window's list; the slides window
// passes onToggle and sends the change to the notes window instead.

import { SLIDES } from '../lib/content';
import { useStore } from '../lib/store';
import { SLIDE_DARK_ON, setSlideOriginal, setSlideTone, slideTone } from '../lib/slideTone';
import type { SlideTone } from '../lib/slideTone';

const CHOICES: [SlideTone, string, string][] = [
  ['match', 'Match theme', 'Match theme: dark slides in a dark theme, original slides in a light one'],
  ['original', 'Original', 'Original: the slides as the lecturer made them'],
  ['dark', 'Dark', 'Dark: dark slides in every theme'],
];

export function SlideColoursRow() {
  const tone = useStore(slideTone, (s) => s.tone);
  const ok = useStore(slideTone, (s) => s.ok);
  if (!SLIDE_DARK_ON) return null;
  return (
    <div className="opt-themes opt-stack">
      <span className="opt-label" id="opt-slidecol">
        Slide colours
      </span>
      <div className="seg seg-fill" role="group" aria-labelledby="opt-slidecol" aria-describedby={ok ? undefined : 'opt-slidecol-off'}>
        {CHOICES.map(([v, label, tip]) => (
          <button key={v} type="button" aria-pressed={tone === v} title={tip} disabled={!ok} onClick={() => setSlideTone(v)}>
            {label}
          </button>
        ))}
      </div>
      {!ok && (
        <p className="opt-note" id="opt-slidecol-off">
          Dark slides are not available in this browser.
        </p>
      )}
    </div>
  );
}

// A slide the build left whole (dark.json "keep", or a notes.json override):
// the dark version of it is the original, dimmed, so there is nothing to switch.
function keptWhole(k: string): boolean {
  return (SLIDES[k] as unknown as { dark?: unknown } | undefined)?.dark === 'keep';
}

export function SlideOrigToggle({ k, onToggle }: { k: string; onToggle?: (on: boolean) => void }) {
  const dark = useStore(slideTone, (s) => SLIDE_DARK_ON && s.dark && s.ok);
  const on = useStore(slideTone, (s) => s.orig[k] === true);
  if (!dark || !k || !SLIDES[k] || keptWhole(k)) return null;
  // The accessible name stays the visible word (WCAG 2.5.3); aria-pressed
  // carries the state, and the tooltip says what a press does.
  const tip = on ? 'Show the dark slide' : 'Show the original slide';
  return (
    <button
      type="button"
      className="sl-orig"
      aria-pressed={on}
      title={tip}
      onClick={() => (onToggle ? onToggle(!on) : setSlideOriginal(k, !on))}
    >
      Original
    </button>
  );
}
