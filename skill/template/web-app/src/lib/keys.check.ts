// Self-check of plainChar in lib/keys.ts: the character a plain key press
// stands for (lib/shortcuts.ts matches the single keys on it), for real key
// events and for the shapes synthesized or remapped events take.
// Run: node src/lib/keys.check.ts
import { plainChar } from './keys.ts';

let passed = 0;
let failed = 0;
function eq(got: string, want: string, name: string) {
  if (got === want) passed++;
  else {
    failed++;
    console.log('FAIL', name, JSON.stringify(got), 'want', JSON.stringify(want));
  }
}

eq(plainChar({ key: 'h', code: 'KeyH', keyCode: 72 }), 'h', 'a real h');
eq(plainChar({ key: 'H', code: 'KeyH', keyCode: 72 }), 'h', 'Caps Lock');
eq(plainChar({ key: 'l', code: '' }), 'l', 'the character without a code');
eq(plainChar({ key: 'Unidentified', code: 'KeyH' }), 'h', 'no character: the position of the code');
eq(plainChar({ key: 'KeyH', code: '' }), 'h', 'the position name in key, no code');
eq(plainChar({ key: 'BracketRight', code: 'BracketRight' }), ']', 'the bracket named, not typed (UX round 3)');
eq(plainChar({ key: 'BracketRight', code: '' }), ']', 'the bracket named in key, no code');
eq(plainChar({ key: 'Unidentified', code: '', keyCode: 72 }), 'h', 'only the legacy keyCode of a letter');
eq(plainChar({ key: 'Process', code: '', keyCode: 229 }), '', 'an input method composing: nothing');
eq(plainChar({ key: 'Escape', code: 'Escape', keyCode: 27 }), '', 'a named key: nothing');
eq(plainChar({ key: 'Shift', code: 'ShiftLeft', keyCode: 16 }), '', 'a modifier: nothing');
eq(plainChar({ key: 'Dead', code: 'Quote', keyCode: 222 }), '', 'a dead key that is not a letter: nothing');
eq(plainChar({ key: 'Unidentified', code: 'Digit1', keyCode: 72 }), '', 'a code that is not a letter wins over the keyCode');
eq(plainChar({ key: 'ж', code: 'Semicolon' }), 'ж', 'another layout keeps its own character');
eq(plainChar({}), '', 'an empty event');

console.log(`keys: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
