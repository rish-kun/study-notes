// Check 144 of ratings/themes/SPEC.md as a node check: the built page is at
// most 16 KB larger than the build before the themes change.
//
//   node ratings/themes/impl/size.mjs <before.html> <after.html>
//
// before: the page built from the sources before this change (page A as
// published, sha256 8c7b94c5...; its site copy docs/comparc-a/index.html is
// that file, and a dry run of the untouched sources gave the same hash);
// after: the QA copy. Prints both sizes and hashes; exits 1 over the cap.
import fs from 'node:fs';
import crypto from 'node:crypto';

const CAP = 16 * 1024;
const [before, after] = process.argv.slice(2);
if (!before || !after) {
  console.error('usage: node size.mjs <before.html> <after.html>');
  process.exit(2);
}
const info = (f) => {
  const b = fs.readFileSync(f);
  return { bytes: b.length, sha: crypto.createHash('sha256').update(b).digest('hex') };
};
const a = info(before);
const b = info(after);
const grew = b.bytes - a.bytes;
console.log(`before ${a.bytes} bytes sha256 ${a.sha} (${before})`);
console.log(`after  ${b.bytes} bytes sha256 ${b.sha} (${after})`);
console.log(`grew ${grew} bytes (${(grew / 1024).toFixed(1)} KB) of a ${CAP} byte cap: ${grew <= CAP ? 'pass' : 'FAIL'}`);
if (grew > CAP) process.exit(1);
