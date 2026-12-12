// Preset keys of this pack's widgets, read by check-content.ts for every
// ":::widget" line and "#try:" link. A value is a check spec string
// (scripts/project-checks.ts, specCheck) or a function returning null when
// the value is fine, else a short reason. Plain data: no imports.
export const KEYS = {
  'weighted-average': {
    items: 'regex:^\\d+(\\.\\d+)?(:\\d+(\\.\\d+)?)?(,\\d+(\\.\\d+)?(:\\d+(\\.\\d+)?)?)*$',
    digits: 'range:0..4',
  },
};
