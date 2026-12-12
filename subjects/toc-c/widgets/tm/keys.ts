// Preset keys of the tm-run widget, read by check-content.ts for every
// ":::widget" line and "#try:" link (WRITING_BRIEF.md section 9). A value is a
// check spec string (scripts/project-checks.ts, specCheck). Plain data: no
// imports. The input may use the symbols of any preset (a, b or 0, 1, not
// mixed); the widget itself says when a symbol is not in the chosen
// machine's input alphabet. "e" is the empty string.
export const KEYS = {
  'tm-run': {
    preset: 'oneOf:tm1-anbn|tm2-eq01|tm3-pal',
    input: 'regex:^(e|[ab]{1,24}|[01]{1,24})$',
    step: 'step',
  },
};
