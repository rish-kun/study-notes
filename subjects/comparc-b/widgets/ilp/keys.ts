// Preset keys of the ilp pack's widgets, read by check-content.ts for every
// ":::widget" line and "#try:" link (spec: /tmp/comparc-widgets/PROPOSAL.md,
// sections 3.5 and 3.6). A value is a check spec string
// (scripts/project-checks.ts, specCheck). Plain data: no imports.
export const KEYS = {
  'loop-stalls': {
    preset: 'oneOf:l37-18|l37-19|l37-20|l37-22',
    fpfp: 'range:0..9',
    fpstore: 'range:0..9',
    loadfp: 'range:0..9',
    loadstore: 'range:0..9',
    intbr: 'range:0..9',
    copies: 'range:1..16',
  },
  tomasulo: {
    preset: 'oneOf:l37-37|l42-10',
    load: 'range:1..99',
    add: 'range:1..99',
    mul: 'range:1..99',
    div: 'range:1..99',
    addrs: 'range:1..6',
    mulrs: 'range:1..6',
    rob: 'oneOf:0|1',
    step: 'step',
  },
};
