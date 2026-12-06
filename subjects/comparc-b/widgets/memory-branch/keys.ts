// Preset keys of the memory-branch pack's widgets, read by check-content.ts
// for every ":::widget" line and "#try:" link (spec:
// /tmp/comparc-widgets/PROPOSAL.md, sections 3.1 to 3.4, and the page B brief
// table). A value is a check spec string (scripts/project-checks.ts,
// specCheck). Plain data: no imports.
export const KEYS = {
  'branch-predictor': {
    preset: 'oneOf:l25-6|l25-7|l25-14|l25-15|l25-21a|l25-21b|l25-21c',
    m: 'range:0..3',
    n: 'range:1..2',
    fsm: 'oneOf:slide|counter',
    init: 'regex:^[01]{1,2}$',
    trace: 'regex:^[a-d]?\\d{0,2}[TN](,[a-d]?\\d{0,2}[TN])*$',
    entries: 'pow2',
    budget: 'int',
  },
  'cache-address': {
    preset: 'oneOf:l30-19|l30-20|l30-21|l30-25|l30-28a|l30-28b|l30-28c|l30-37|l30-40|l30-49',
    abits: 'range:4..64',
    unit: 'oneOf:byte|word',
    bsize: 'pow2',
    blocks: 'pow2',
    kb: 'pow2',
    ways: 'pow2',
    addr: 'addr',
  },
  'cache-trace': {
    preset: 'oneOf:l30-13|l30-46|l30-47|l30-48',
    blocks: 'pow2',
    ways: 'pow2',
    bsize: 'pow2',
    refs: 'intList',
    policy: 'oneOf:lru|fifo',
    step: 'step',
  },
  'cache-performance': {
    preset: 'oneOf:l30-31|l30-33|l30-34|l30-54|l30-56',
    mode: 'oneOf:cpi|amat',
    base: 'num',
    miss: 'num',
    dmiss: 'num',
    mem: 'num',
    penalty: 'num',
    l2hit: 'num',
    l2miss: 'num',
    gmiss: 'num',
    cycle: 'num',
  },
};
