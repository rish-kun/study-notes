// Slide colours, the two controls (ratings/pdf-dark/final/SPEC.md 2.1, 2.4
// and 5.4, ratings/themes/SPEC.md 3 and 7). Both read lib/slideTone.ts.
//
// SlideColoursRow is the "Slide colours" picker of the Aa panel (Chrome.tsx),
// the same swatch grid as the Theme block above it (SwatchPicker.tsx): Match
// theme, Original, Paper, Sepia on the top row, Dark, Dusk, Night, Contrast
// on the bottom row, so the slide colour that goes with a theme sits at the
// same place in its grid. Each swatch is a tiny slide in that colour; Match's
// shows the notes beside the slide it resolves to now, and the line right of
// the label names it ("Match theme (Paper)"). It shows on every page with
// slides; a page built with `slideDark: false` offers the top row only. When
// the browser cannot make dark slides, the four dark swatches are disabled
// and a line says so.
//
// SlideOrigToggle is "Original" on one slide: the slide card's tools
// (SlideRail.tsx), the large view's bar (SlidePeek.tsx) and the slides
// window's bar (SlideWindow.tsx). It shows only while slides are shown dark
// and the slide is not kept whole (a kept slide already is the original).
// Without onToggle it writes the notes window's list; the slides window
// passes onToggle and sends the change to the notes window instead.

import { SLIDES } from '../lib/content';
import { useStore } from '../lib/store';
import { SLIDE_DARK_ON, SLIDE_TONE_ON, setSlideOriginal, setSlideTone, slideTone } from '../lib/slideTone';
import { LOOK_NAME, SLIDE_TONES, isDarkLook } from '../lib/slideToneCore';
import type { SlideTone } from '../lib/slideToneCore';
import { SwatchPicker } from './SwatchPicker';
import type { SwatchItem } from './SwatchPicker';

const TIPS: Record<SlideTone, string> = {
  match: 'Match theme: the slide colour that goes with the theme',
  original: 'Original: the slides as the lecturer made them, in every theme',
  paper: 'Paper: cream paper',
  sepia: 'Sepia: tan paper',
  dark: 'Dark: charcoal paper, light ink',
  dusk: 'Dusk: warm dark paper',
  night: 'Night: near black paper, softer ink',
  contrast: 'Contrast: black paper, white ink',
};

// a page without dark slides offers Match and the light looks only
const CHOICES = SLIDE_TONES.filter((t) => SLIDE_DARK_ON || t === 'match' || !isDarkLook(t));

export function SlideColoursRow() {
  const tone = useStore(slideTone, (s) => s.tone);
  const look = useStore(slideTone, (s) => s.look);
  const ok = useStore(slideTone, (s) => s.ok);
  if (!SLIDE_TONE_ON) return null;
  const items: SwatchItem<SlideTone>[] = CHOICES.map((t) => ({
    v: t,
    label: t === 'match' ? 'Match' : LOOK_NAME[t],
    name: t === 'match' ? LOOK_NAME.match : undefined,
    tip: TIPS[t],
    disabled: !ok && t !== 'match' && isDarkLook(t),
    swatch:
      t === 'match' ? (
        <span className="pick-swatch match-swatch" aria-hidden="true">
          <span className="match-notes">Aa</span>
          <span className={`slide-swatch slide-swatch-${look} is-narrow`} />
        </span>
      ) : (
        <span className={`pick-swatch slide-swatch slide-swatch-${t}`} aria-hidden="true" />
      ),
  }));
  return (
    <div className="opt-themes">
      <div className="opt-head">
        <span className="opt-label" id="opt-slidecol">
          Slide colours
        </span>
        <span className="opt-value" aria-hidden="true">
          {tone === 'match' ? `${LOOK_NAME.match} (${LOOK_NAME[look]})` : LOOK_NAME[tone]}
        </span>
      </div>
      <SwatchPicker labelId="opt-slidecol" value={tone} items={items} onPick={setSlideTone} describedBy={ok ? undefined : 'opt-slidecol-off'} />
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
