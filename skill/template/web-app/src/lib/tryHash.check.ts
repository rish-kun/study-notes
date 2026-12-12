// Self-check of lib/tryHash.ts: a "#try:" link in the address bar (TOC B QA,
// the encoded PDA link). Run: node src/lib/tryHash.check.ts
import { samePresetSlot, tryFromHash } from './tryHash.ts';

let passed = 0;
let failed = 0;
function eq(name: string, got: unknown, want: unknown) {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g === w) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got  ${g}\n  want ${w}`);
  }
}

// the QA link: an encoded "#" at the end of the input stays in the input
eq('the QA link', tryFromHash('#try:pda-run?preset=l21-0p1p&input=000111%23'), { widget: 'pda-run', preset: { preset: 'l21-0p1p', input: '000111#' } });
eq('without the leading #', tryFromHash('try:pda-run?preset=l21-0p1p&input=000111%23'), { widget: 'pda-run', preset: { preset: 'l21-0p1p', input: '000111#' } });
eq('no preset', tryFromHash('#try:weighted-average'), { widget: 'weighted-average', preset: {} });
eq('an empty query', tryFromHash('#try:weighted-average?'), { widget: 'weighted-average', preset: {} });
eq('lists with commas', tryFromHash('#try:weighted-average?items=90:1,70:3&digits=2'), { widget: 'weighted-average', preset: { items: '90:1,70:3', digits: '2' } });
// values are decoded exactly once, after the split on "&"
eq('an encoded & stays in its value', tryFromHash('#try:w?a=x%26y&b=2'), { widget: 'w', preset: { a: 'x&y', b: '2' } });
eq('an encoded percent sign is decoded once', tryFromHash('#try:w?a=50%25'), { widget: 'w', preset: { a: '50%' } });
eq('a space', tryFromHash('#try:w?input=a%20b'), { widget: 'w', preset: { input: 'a b' } });
// an encoded prefix or "?" (some apps encode the whole fragment)
eq('an encoded colon', tryFromHash('#try%3Apda-run?input=01'), { widget: 'pda-run', preset: { input: '01' } });
eq('an encoded question mark', tryFromHash('#try%3Apda-run%3Finput%3D01'), { widget: 'pda-run', preset: { input: '01' } });
// the motion debug parameters are not part of the preset
eq('motion debug after the link', tryFromHash('#try:w?a=1&motion=debug&slow=4'), { widget: 'w', preset: { a: '1' } });
eq('motion debug before the link', tryFromHash('#motion=debug&try:w?a=1'), { widget: 'w', preset: { a: '1' } });
// other hashes are not "#try:" links
eq('a section id', tryFromHash('#l16-cyk'), null);
eq('a figure link', tryFromHash('#fig:p2-curve?f=0.9'), null);
eq('a slide link', tryFromHash('#slide:L7-17'), null);
eq('practice', tryFromHash('#practice'), null);
eq('empty', tryFromHash(''), null);
eq('just #', tryFromHash('#'), null);
eq('no widget id', tryFromHash('#try:'), null);
eq('no widget id before the query', tryFromHash('#try:?a=1'), null);
eq('a widget id with a space', tryFromHash('#try:a%20b'), null);
eq('upper case prefix is not a link', tryFromHash('#TRY:w'), null);
eq('a malformed escape is kept as written', tryFromHash('#try:w?a=%E0%A4'), { widget: 'w', preset: { a: '%E0%A4' } });

// samePresetSlot: the placement whose own keys have the address's preset (TOC QA, final)
{
  const slot = (domId: string, widget: string, params: Record<string, string>) => ({ domId, widget, params });
  // the fa-run placements of TOC page A, part 1, in reading order, and another widget with the same preset name
  const SLOTS = [
    slot('widget-fa-run', 'fa-run', { preset: 'l1-div4', input: '1100', step: '0' }),
    slot('widget-fa-run-2', 'fa-run', { preset: 'l1-same-ends', input: '0110', step: '0' }),
    slot('widget-other', 'other-run', { preset: 'l1-mod3' }),
    slot('widget-fa-run-3', 'fa-run', { preset: 'l1-mod3', input: '110', step: '0' }),
    slot('widget-fa-run-4', 'fa-run', { preset: 'l1-no11', input: '0110', step: '0' }),
    slot('widget-fa-run-5', 'fa-run', { preset: 'l1-mod3', input: '0', step: '0' }),
  ];
  const at = (hash: string) => {
    const t = tryFromHash(hash)!;
    return samePresetSlot(SLOTS, t.widget, t.preset)?.domId;
  };
  eq('the QA address lands on the mod 3 card, not the first fa-run', at('#try:fa-run?preset=l1-mod3&input=1001'), 'widget-fa-run-3');
  eq('the first placement with that preset, in reading order', at('#try:fa-run?preset=l1-mod3'), 'widget-fa-run-3');
  eq('the first placement when its own preset is asked for', at('#try:fa-run?preset=l1-div4&input=1'), 'widget-fa-run');
  eq('a later preset', at('#try:fa-run?preset=l1-no11'), 'widget-fa-run-4');
  eq('only placements of the same widget', at('#try:other-run?preset=l1-mod3'), 'widget-other');
  eq('no preset in the address: the click path decides', at('#try:fa-run?input=1001'), undefined);
  eq('a preset no placement has: the click path decides', at('#try:fa-run?preset=l1-unknown'), undefined);
  eq('an empty preset: the click path decides', at('#try:fa-run?preset='), undefined);
  eq('no placements', samePresetSlot([], 'fa-run', { preset: 'l1-mod3' }), undefined);
}

console.log(`tryHash: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
