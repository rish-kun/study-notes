// Preset keys of the cyk-table widget, read by check-content.ts for every
// ":::widget" line and "#try:" link (WRITING_BRIEF.md section 9). A value is a
// check spec string (scripts/project-checks.ts, specCheck). Plain data: no
// imports. grammar: CNF rules separated by ";", alternatives by "|", the arrow
// written ">", no spaces ("S>AB|BC;A>BA|a"); a variable is a capital letter
// with optional digits, a terminal one small letter or digit, ε the empty
// right side. The widget itself says when a rule is not in CNF. input: up to
// 10 terminals, "e" for the empty string.
export const KEYS = {
  'cyk-table': {
    preset: 'oneOf:l16-baaba',
    grammar: 'regex:^[A-Z][0-9]*>[A-Za-z0-9ε]+(\\|[A-Za-z0-9ε]+)*(;[A-Z][0-9]*>[A-Za-z0-9ε]+(\\|[A-Za-z0-9ε]+)*)*$',
    input: 'regex:^(e|[a-z0-9]{1,10})$',
    step: 'step',
  },
};
