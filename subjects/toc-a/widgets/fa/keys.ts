// Preset keys of the fa pack's widgets, read by check-content.ts for every
// ":::widget" line and "#try:" link (WRITING_BRIEF.md section 9). A value is a
// check spec string (scripts/project-checks.ts, specCheck). Plain data: no
// imports. An input may use the symbols of any preset (0, 1 or a, b, not
// mixed); the widget itself says when a symbol is not in the chosen
// automaton's alphabet. "e" is the empty string.
//   fa-run step: symbols read (0 to the input length, or end).
//   subset-step step: moves computed (0 is the start state only; each move
//     fills one cell of the table, so a row is complete after 2 moves per row
//     on a two symbol alphabet; end is the whole DFA).
//   dfa-min k: the level Ek shown (0, 1, ..., or end, the stable level with the
//     minimal DFA).
export const KEYS = {
  'fa-run': {
    preset: 'oneOf:l1-div4|l1-mod3|l1-same-ends|l1-no11|l4-abc|l4-tree|l4-third-last|l5-sipser',
    input: 'regex:^(e|[01]{1,24}|[ab]{1,24})$',
    step: 'step',
  },
  'subset-step': {
    preset: 'oneOf:l5-sipser|l5-prac1|l5-prac2|l4-tree',
    step: 'step',
  },
  'dfa-min': {
    preset: 'oneOf:l10-5|l10-12|l10-18|l10-23',
    k: 'step',
  },
};
