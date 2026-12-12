// Preset keys of the cnf-steps widget, read by check-content.ts for every
// ":::widget" line and "#try:" link (WRITING_BRIEF.md section 9). A value is a
// check spec string (scripts/project-checks.ts, specCheck). Plain data: no
// imports. stage: the grammar after that stage; "end" shows the CNF grammar
// beside the original.
export const KEYS = {
  'cnf-steps': {
    preset: 'oneOf:l15-ex1|l15-ex2|l15-prac',
    stage: 'oneOf:start|null|unit|useless|long|terminals|end',
  },
};
