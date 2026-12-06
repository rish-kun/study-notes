// Preset keys of the perf-isa widgets, read by check-content.ts for every
// ":::widget" line and "#try:" link. A value is a check spec string
// (scripts/project-checks.ts, specCheck). Spec: PROPOSAL.md sections 2.1 to
// 2.5. weighted-cpi lists the presets of both pages, so this pack can be
// copied to page B unchanged. Plain data: no imports.
export const KEYS = {
  'cpu-time': {
    preset: 'oneOf:l1-21|l1-24|l1-29|l1-33',
    a: 'regex:^(\\d+(\\.\\d+)?(e\\d+)?:)?\\d+(\\.\\d+)?:\\d+(\\.\\d+)?(ps|ns|MHz|GHz)$',
    b: 'regex:^(\\d+(\\.\\d+)?(e\\d+)?:)?\\d+(\\.\\d+)?:\\d+(\\.\\d+)?(ps|ns|MHz|GHz)$',
    times: 'regex:^\\d+(\\.\\d+)?,\\d+(\\.\\d+)?$',
    target: 'regex:^\\d+(\\.\\d+)?(MHz|GHz):\\d+(\\.\\d+)?:\\d+(\\.\\d+)?:\\d+(\\.\\d+)?$',
  },
  'weighted-cpi': {
    preset: 'oneOf:l1-31|l16-12|l21-48-multi|l21-48-pipe',
    cpi: 'regex:^\\d+(\\.\\d+)?(,\\d+(\\.\\d+)?)*$',
    mix: 'regex:^\\d+(\\.\\d+)?(,\\d+(\\.\\d+)?)*$',
    mix2: 'regex:^\\d+(\\.\\d+)?(,\\d+(\\.\\d+)?)*$',
    names: 'regex:^[a-z]+(,[a-z]+)*$',
    cycle: 'num',
  },
  amdahl: {
    preset: 'oneOf:l1-44|l1-45-4x|l1-45-5x',
    f: 'unit',
    total: 'num',
    part: 'num',
    p: 'num',
    goal: 'num',
  },
  'mips-encoder': {
    preset: 'oneOf:l4-14|l4-15|l4-16|l4-17|l4-18|l4-19|l4-22|l4-23|l4-27|l4-37-jalr|l4-37-jr',
    asm: 'regex:^[a-z]+(,-?[a-z0-9]+){0,3}$',
    hex: 'hex:8',
    pc: 'addr',
  },
  ieee754: {
    preset: 'oneOf:l7-23|l7-20-min|l7-20-max|l7-35',
    value: 'regex:^-?\\d+(\\.\\d+)?(e-?\\d+)?$',
    hex: 'hex:8',
    mul: 'regex:^0x[0-9A-Fa-f]{8},0x[0-9A-Fa-f]{8}$',
  },
};
