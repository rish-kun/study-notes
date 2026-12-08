// Self-check of lib/courseCore.ts (UX round 5). Run: node src/lib/courseCore.check.ts
import { HOP, courseDeckKey, courseIdOf, coursePrefsKey, decodeHop, hopDeckUrl, hopGo, hopHere, parseBlob, readSection, writeSection } from './courseCore.ts';

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string) {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name);
  }
}

const parts = [{ site: '../comparc-a/', file: 'CompArch_Notes_L1_L20.html' }, { site: '../comparc-b/', file: 'CompArch_Notes_L21_L43.html' }];

// course id and keys
ok(courseIdOf({ id: 'comparc', parts }) === 'comparc', 'course.id wins');
ok(courseIdOf({ name: 'Computer Architecture', parts }) === 'computer-architecture', 'else a slug of the name');
ok(courseIdOf({ id: 'comparc', parts: [parts[0]] }) === null, 'one part is not a course');
ok(courseIdOf(null) === null && courseIdOf({ id: 'Bad Id', name: '', parts }) === null, 'no usable id');
// the keys must not end like a storage prefix key of publish.ts or site.ts
const TAIL = /(?::(?:v1|scroll|sol|pins|panel|figdark|study|slidelink|scroll-lec)\b|-slides\b)/;
const found = (s: string) => new RegExp(String.raw`["'\x60]([a-z][a-z0-9_-]*?)` + TAIL.source, 'g').test(s);
ok(!found(`'${coursePrefsKey('comparc')}'`) && !found(`"${courseDeckKey('comparc')}"`) && !found(`'${HOP}'`), 'course keys are not read as a second storage prefix');
ok(found(`'comparcanotes:v1'`), 'the prefix test itself still finds a real key');

// B: sections and migration
const part = { theme: 'dark', fs: 3, collapsed: { x: true } };
const F = ['theme', 'fs', 'focus'] as const;
let r = readSection(parseBlob(null), 'settings', part, F);
ok(r.changed && r.values.theme === 'dark' && r.values.fs === 3 && !('focus' in r.values) && !('collapsed' in r.values), 'first load migrates the shared fields of the part');
ok(r.blob.sections.settings.theme === 'dark', 'the migrated values go into the course blob');
r = readSection(r.blob, 'settings', { theme: 'light', fs: 1 }, F);
ok(!r.changed && r.values.theme === 'dark' && r.values.fs === 3, 'the other part then reads the course values, not its own');
r = readSection(r.blob, 'settings', { focus: true }, F);
ok(r.changed && r.values.focus === true && r.values.theme === 'dark', 'a field the course blob lacks is migrated too');
const w = writeSection(r.blob, 'settings', { theme: 'light', fs: 2, focus: false, collapsed: {} }, F);
ok(w.sections.settings.theme === 'light' && w.sections.settings.focus === false && !('collapsed' in w.sections.settings), 'writes only the shared fields');
// the slide colours (lib/slideTone.ts, section 'slides'): part 1's own choice
// migrates into the course blob, part 2 then reads it, and the one time line
// is shared once said
const SF = ['tone', 'hint'] as const;
let sl = readSection(w, 'slides', { tone: 'dark' }, SF);
ok(sl.changed && sl.values.tone === 'dark' && !('hint' in sl.values) && sl.blob.sections.settings.theme === 'light', 'slides: a part\'s own choice migrates beside the other sections');
sl = readSection(sl.blob, 'slides', {}, SF);
ok(!sl.changed && sl.values.tone === 'dark', 'slides: the other part reads the shared choice');
sl = readSection(writeSection(sl.blob, 'slides', { tone: 'original', hint: true }, SF), 'slides', { tone: 'match' }, SF);
ok(!sl.changed && sl.values.tone === 'original' && sl.values.hint === true, 'slides: a new choice and the hint flag are shared, not the part\'s old value');
ok(parseBlob({ sections: { a: [1], b: { x: 1 } } }).sections.b.x === 1 && !parseBlob({ sections: { a: [1] } }).sections.a, 'parses defensively');

// A: hop messages
ok(JSON.stringify(decodeHop(hopHere('comparc', 1), 'comparc', 2)) === JSON.stringify(hopHere('comparc', 1)), 'here round trips');
ok(decodeHop(hopGo('comparc', 0, 'AbCdEf123456'), 'comparc', 2)?.t === 'go', 'go round trips');
ok(decodeHop(hopHere('other', 1), 'comparc', 2) === null, 'another course is ignored');
ok(decodeHop(hopHere('comparc', 2), 'comparc', 2) === null && decodeHop({ ...hopGo('comparc', 0, 'x'), k: 'x' }, 'comparc', 2) === null, 'bad part or session is ignored');
ok(decodeHop({ ch: 'comparcanotes-slides', t: 'hello' }, 'comparc', 2) === null, 'slide link messages are not hops');

// A: the other part's slides page
ok(hopDeckUrl('https://notes.example/comparc-a/?deck=1&k=old#x', parts[1], 'NEWSID1234') === 'https://notes.example/comparc-b/?deck=1&k=NEWSID1234', 'site: the sibling folder');
ok(hopDeckUrl('file:///Users/me/notes/CompArch_Notes_L1_L20.html?deck=1&k=old', parts[1], 'NEWSID1234') === 'file:///Users/me/notes/CompArch_Notes_L21_L43.html?deck=1&k=NEWSID1234', 'file: the file next to this one');
ok(hopDeckUrl('http://localhost:5173/comparc-b/?deck=1&k=a&debug=sync', parts[0], 'NEWSID1234').endsWith('?deck=1&k=NEWSID1234&debug=sync'), 'keeps the debug flag');

console.log(`courseCore: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
