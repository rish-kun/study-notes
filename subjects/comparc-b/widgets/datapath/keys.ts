// Preset keys of the datapath pack's widgets, read by check-content.ts for
// every ":::widget" line and "#try:" link (spec: /tmp/comparc-widgets/PROPOSAL.md,
// sections 2.6 to 2.10). A value is a check spec string
// (scripts/project-checks.ts, specCheck). Plain data: no imports.
// datapath-timing and pipeline-diagram also hold the page B presets, so the
// pack can be copied to page B unchanged.
export const KEYS = {
  'datapath-timing': {
    preset: 'oneOf:l13-28|l18-4|l21-47',
    mem: 'num',
    alu: 'num',
    reg: 'num',
    fpadd: 'num',
    fpmul: 'num',
    mix: 'regex:^\\d+(\\.\\d+)?(,\\d+(\\.\\d+)?){4,6}$',
  },
  'multicycle-stepper': {
    preset: 'oneOf:l16-11',
    seq: 'listOf:lw|sw|add|sub|and|or|slt|beq|j',
    step: 'step',
  },
  'pipeline-diagram': {
    preset: 'oneOf:l18-10|l18-12|l18-13|l18-15a|l18-15b|l18-42|l21-4|l21-15|l21-20|l21-28|l21-37|l21-41|l21-44|l21-45|l21-46',
    forward: 'oneOf:0|1',
    branch: 'oneOf:id|mem',
    taken: 'oneOf:0|1',
    cc: 'int',
  },
  'twos-adder': {
    preset: 'oneOf:l7-9a|l7-9b|l7-9c|l7-9d|l7-9e|l10-9a|l10-9b',
    a: 'regex:^[01]{2,16}$',
    b: 'regex:^[01]{2,16}$',
    op: 'oneOf:add|sub',
  },
  'mul-div-stepper': {
    preset: 'oneOf:l7-11|l7-14',
    op: 'oneOf:mul|div',
    a: 'int',
    b: 'int',
    bits: 'range:2..8',
    step: 'step',
  },
};
