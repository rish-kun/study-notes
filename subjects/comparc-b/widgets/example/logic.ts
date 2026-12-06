// Pure logic of the example widget (no React), so logic.check.ts can test it
// with plain node.

export interface Item {
  value: number;
  weight: number;
}

/** "80:2,90:1" to items; null when malformed. A bare number has weight 1. */
export function parseItems(text: string): Item[] | null {
  const out: Item[] = [];
  for (const raw of String(text).split(',')) {
    const t = raw.trim();
    if (!t) continue;
    const m = /^(\d+(?:\.\d+)?)(?::(\d+(?:\.\d+)?))?$/.exec(t);
    if (!m) return null;
    out.push({ value: +m[1], weight: m[2] === undefined ? 1 : +m[2] });
  }
  return out.length ? out : null;
}

/** Weighted average: sum(value x weight) / sum(weight); null when the weights add up to 0. */
export function weightedAverage(items: Item[]): { sum: number; weights: number; avg: number | null } {
  const sum = items.reduce((a, it) => a + it.value * it.weight, 0);
  const weights = items.reduce((a, it) => a + it.weight, 0);
  return { sum, weights, avg: weights > 0 ? sum / weights : null };
}
