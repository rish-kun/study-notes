// Preset keys of the pda-run widget, read by check-content.ts for every
// ":::widget" line and "#try:" link (WRITING_BRIEF.md section 9). A value is a
// check spec string (scripts/project-checks.ts, specCheck). Plain data: no
// imports. The input may use the symbols of any preset (0, 1, c, a, b and the
// end markers # and $); the widget itself says when a symbol is not in the
// chosen machine's input alphabet. "e" is the empty string. In a "#try:" link
// write # as %23 and $ as %24 (a second # inside a link target is not safe);
// in a ":::widget" line write them as they are.
export const KEYS = {
  'pda-run': {
    preset: 'oneOf:l17-0nc21n-stack|l17-0nc21n-final|l18-wcwr|l21-0p1p|l21-pal|l21-neq',
    input: 'regex:^(e|([01abc#$]|%23|%24){1,24})$',
    step: 'step',
  },
};
