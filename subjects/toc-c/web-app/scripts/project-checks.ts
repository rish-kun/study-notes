// Checker data for check-content.ts. The data itself lives in the project
// config (config.checks) and in the widget packs (an optional keys.ts beside
// a pack's index.ts exporting KEYS); this file holds the validators and
// merges the two for the active project. Plain node.
//
// Never loosen a verified number.

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { CheckSpec, ProjectChecks } from '../projects/types.ts';
import type { ProjectEnv } from './project-env.ts';

/* ------------------------------------------------------------ validators */

// A validator returns null when the value is fine, else a short reason.
export type Check = (v: string) => string | null;

export const INT_LIST: Check = (v) => (/^\d+(,\d+)*$/.test(v) ? null : 'expected a comma separated list of integers');
export const NUM: Check = (v) => (/^\d+(\.\d+)?$/.test(v) ? null : 'expected a non negative number');
export const INT: Check = (v) => (/^\d+$/.test(v) ? null : 'expected a non negative integer');
export const UNIT: Check = (v) => (/^\d+(\.\d+)?$/.test(v) && +v >= 0 && +v <= 1 ? null : 'expected a number from 0 to 1');
export const STEP: Check = (v) => (v === 'end' || /^\d+$/.test(v) ? null : 'expected 0, a step number or end');
export const BITS: Check = (v) => (/^[01]+$/.test(v) ? null : 'expected a bit string');
export const intRange =
  (lo: number, hi: number): Check =>
  (v) =>
    /^\d+$/.test(v) && +v >= lo && +v <= hi ? null : `expected an integer from ${lo} to ${hi}`;
export const oneOf =
  (...opts: string[]): Check =>
  (v) =>
    opts.includes(v) ? null : `expected one of ${opts.join(', ')}`;
export const listOf =
  (...opts: string[]): Check =>
  (v) =>
    v.split(',').every((x) => opts.includes(x)) ? null : `expected a comma list of ${opts.join(', ')}`;
/** Hex with "0x" and 1 to `digits` hex digits. */
export const hex =
  (digits: number): Check =>
  (v) =>
    new RegExp(`^0x[0-9A-Fa-f]{1,${digits}}$`).test(v) ? null : `expected hex with 0x and at most ${digits} digits`;
/** A decimal integer, or hex with "0x" (up to 8 digits). */
export const ADDR: Check = (v) => (/^\d+$/.test(v) || /^0x[0-9A-Fa-f]{1,8}$/.test(v) ? null : 'expected a decimal integer or hex with 0x');
export const POW2: Check = (v) =>
  /^\d+$/.test(v) && +v >= 1 && (+v & (+v - 1)) === 0 ? null : 'expected a power of 2';
export const matches =
  (re: RegExp, what = `a value matching ${re}`): Check =>
  (v) =>
    re.test(v) ? null : `expected ${what}`;

/**
 * A check written as a string, so a config can stay plain data:
 *   int, num, unit (0 to 1), step (0, n or end), intList, bits, addr, pow2, any,
 *   range:LO..HI, oneOf:a|b|c, listOf:a|b|c, hex:DIGITS, regex:SOURCE
 */
export function specCheck(spec: CheckSpec): Check {
  if (typeof spec === 'function') return spec;
  const [kind, ...restParts] = spec.split(':');
  const rest = restParts.join(':');
  switch (kind) {
    case 'int':
      return INT;
    case 'num':
      return NUM;
    case 'unit':
      return UNIT;
    case 'step':
      return STEP;
    case 'intList':
      return INT_LIST;
    case 'bits':
      return BITS;
    case 'addr':
      return ADDR;
    case 'pow2':
      return POW2;
    case 'any':
      return () => null;
    case 'range': {
      const m = /^(\d+)\.\.(\d+)$/.exec(rest);
      if (!m) throw new Error(`check spec "${spec}": expected range:LO..HI`);
      return intRange(+m[1], +m[2]);
    }
    case 'oneOf':
      return oneOf(...rest.split('|'));
    case 'listOf':
      return listOf(...rest.split('|'));
    case 'hex':
      return hex(+rest || 8);
    case 'regex':
      return matches(new RegExp(rest));
    default:
      throw new Error(`unknown check spec "${spec}"`);
  }
}

/* ------------------------------------------------------------ project data */

export interface LoadedChecks {
  widgetKeys: Record<string, Record<string, Check>>;
  registry: Record<string, string[]>;
  verified: Record<string, string[]>;
  minFigures: number;
  exactFigures: number | undefined;
  minQuestions: number;
  forbidden: string[];
  explain: 'off' | 'warn' | 'strict';
  explainKnownAbbrevs: string[];
}

/** The checker data of the active project: each pack's KEYS, then config.checks over them. */
export async function loadChecks(env: ProjectEnv): Promise<LoadedChecks> {
  const C: ProjectChecks = env.config.checks || {};
  const widgetKeys: Record<string, Record<string, Check>> = {};
  const add = (table: Record<string, Record<string, CheckSpec>> | undefined, from: string) => {
    for (const [w, keys] of Object.entries(table || {})) {
      const out = (widgetKeys[w] = widgetKeys[w] || {});
      for (const [k, spec] of Object.entries(keys)) {
        try {
          out[k] = specCheck(spec);
        } catch (e) {
          throw new Error(`${from}: widget ${w} key ${k}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  };
  for (const p of env.packs) {
    if (!p.keys || !fs.existsSync(p.keys)) continue;
    const mod = await import(pathToFileURL(p.keys).href);
    add(mod.KEYS, p.keys);
  }
  add(C.widgetKeys, env.file);
  return {
    widgetKeys,
    registry: C.registry || {},
    verified: C.verified || {},
    minFigures: C.minFigures ?? 0,
    exactFigures: C.exactFigures,
    minQuestions: C.minQuestions ?? 0,
    forbidden: C.forbiddenDirectives || [],
    explain: explainMode(C.explain, env.file),
    explainKnownAbbrevs: C.explainKnownAbbrevs || [],
  };
}

function explainMode(v: unknown, from: string): 'off' | 'warn' | 'strict' {
  if (v === undefined) return 'strict';
  if (v === 'off' || v === 'warn' || v === 'strict') return v;
  throw new Error(`${from}: checks.explain must be 'off', 'warn' or 'strict', got ${JSON.stringify(v)}`);
}
