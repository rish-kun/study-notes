// Self-check of lib/widgetMemoryCore.ts (UX round 4, item A). Run: node src/lib/widgetMemoryCore.check.ts
import { createWriter, pickRestore, prune, sameShape } from './widgetMemoryCore.ts';
import type { Entry } from './widgetMemoryCore.ts';

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string) {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name);
  }
}

// shapes
ok(sameShape({ a: '1', b: 2 }, { a: '9', b: 3 }), 'same keys and kinds');
ok(!sameShape({ a: '1' }, { a: '1', b: 2 }), 'a missing key does not fit');
ok(!sameShape({ a: 1 }, { a: '1' }), 'a number does not fit a string');
ok(sameShape({ cc: 4 }, { cc: null }) && sameShape({ cc: null }, { cc: 4 }), 'null fits a number');
ok(sameShape({ xs: [1, 2] }, { xs: [3] }) && !sameShape({ xs: ['a'] }, { xs: [3] }), 'arrays by element kind');

// restore choice
const ex = { blocks: '32', ways: '1' };
const e: Entry = { p: '{"preset":"l30-12"}', s: { blocks: '128', ways: '1' }, t: 1 };
ok(JSON.stringify(pickRestore(e, '{"preset":"l30-12"}', 0, ex)) === '{"blocks":"128","ways":"1"}', 'restores the saved inputs on a plain load');
ok(pickRestore(e, '{"preset":"l30-12"}', 3, ex) === null, 'a link preset on load wins');
ok(pickRestore(e, '{"preset":"other"}', 0, ex) === null, 'another authored preset starts from its example');
ok(pickRestore({ ...e, s: { blocks: 128 } }, '{"preset":"l30-12"}', 0, ex) === null, 'a saved state of another shape is ignored');
ok(pickRestore(undefined, '{}', 0, ex) === null, 'nothing saved');

// pruning
const many: Record<string, Entry> = {};
for (let i = 0; i < 45; i++) many['w' + i] = { p: '{}', s: {}, t: i };
prune(many, 40);
ok(Object.keys(many).length === 40 && !many.w0 && !!many.w44, 'keeps the 40 most recent');

// the writer saves before a prompt reload: the microtask after the commit, or flush on page hide
let writes = 0;
const w = createWriter(() => writes++);
w.schedule();
w.schedule();
ok(writes === 0 && w.pending(), 'two changes in one commit wait for one write');
w.flush();
ok(writes === 1 && !w.pending(), 'flush (page hide, unload) writes a pending change at once');
w.flush();
ok(writes === 1, 'flush with nothing pending writes nothing');
w.schedule();
await Promise.resolve();
ok(writes === 2 && !w.pending(), 'the write lands in the microtask after the change, with no debounce');

console.log(`widgetMemoryCore: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
