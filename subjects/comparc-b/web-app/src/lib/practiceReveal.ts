// Practice keeps its own "show every solution" switch (UX round 3, item A).
//
// The Notes-wide Solutions setting (settings.revealAll, saved) is for reading
// worked examples. Practice is for a first attempt, so it never inherits it:
// it has a session switch of its own that is off every time Practice is
// entered. The top bar Solutions switch, its key and Practice's own button
// all go through toggleSolutions(), which changes the switch of the view on
// screen. Notes keeps its setting untouched and shows it again on return.

import { createStore, settings, toast, toggleRevealAll, ui, useStore } from './store';
import { keepPlace } from './anchor';

export const practiceReveal = createStore<{ on: boolean }>({ on: false });

// off whenever Practice is entered
let lastView = ui.get().view;
ui.subscribe(() => {
  const v = ui.get().view;
  if (v === lastView) return;
  lastView = v;
  if (v === 'practice' && practiceReveal.get().on) practiceReveal.set({ on: false });
});

/** The reveal-all state of the view on screen (Practice: its own; elsewhere: the Notes setting). */
export function useRevealAll(): boolean {
  const practice = useStore(ui, (s) => s.view === 'practice');
  const own = useStore(practiceReveal, (s) => s.on);
  const notes = useStore(settings, (s) => s.revealAll);
  return practice ? own : notes;
}

/** The Solutions switch, its key and Practice's button: the switch of the view on screen. */
export function toggleSolutions(): void {
  if (ui.get().view !== 'practice') {
    toggleRevealAll();
    return;
  }
  const next = !practiceReveal.get().on;
  keepPlace(); // the cards above the reading line grow or shrink
  practiceReveal.set({ on: next });
  ui.set({ practiceOpen: {} });
  toast(next ? 'All solutions shown in Practice' : 'All solutions hidden in Practice');
}
