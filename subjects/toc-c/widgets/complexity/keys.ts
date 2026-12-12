// Preset keys of the sat-clique widget, read by check-content.ts for every
// ":::widget" line and "#try:" link (WRITING_BRIEF.md section 9). A value is a
// check spec string (scripts/project-checks.ts, specCheck). Plain data: no
// imports. formula: clauses separated by ";", literals by ",", a negated
// literal written with "~" (x1,x2,x3;~x1,~x3,x4), at most 6 clauses of 1 to 3
// literals over x1 to x8. assign: one bit per variable in the order x1, x2, ...
export const KEYS = {
  'sat-clique': {
    preset: 'oneOf:cx2-13',
    formula: 'regex:^~?x[1-8](,~?x[1-8]){0,2}(;~?x[1-8](,~?x[1-8]){0,2}){0,5}$',
    assign: 'regex:^[01]{1,8}$',
  },
};
