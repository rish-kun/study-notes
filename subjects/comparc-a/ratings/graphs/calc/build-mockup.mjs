// Builds ../mockup.html: calc/mockup.src.html with the prototype modules put
// inline (a page opened from a file cannot import modules), and prints the
// byte counts the spec's size estimate starts from.
// Run: node build-mockup.mjs
import fs from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const strip = (src) => src
  .replace(/^import[^;]*;\n/gm, '')
  .replace(/^export \{[^}]*\};\n/gm, '')
  .replace(/^export (const|function|class) /gm, '$1 ');
const files = ['graph-core.mjs', 'graph-render.mjs', 'samples.mjs'];
const parts = files.map((f) => strip(fs.readFileSync(here(`./${f}`), 'utf8')));
const core = parts.join('\n');
if (/^\s*(import|export)\b/m.test(core)) throw new Error('an import or export line is left');
const html = fs.readFileSync(here('./mockup.src.html'), 'utf8').replace('/*__CORE__*/', () => core.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(here('../mockup.html'), html);

// a rough minified size: comments and leading space removed (the real build minifies further)
const rough = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/^\s+/gm, '').replace(/\n+/g, '\n');
const kb = (n) => (n / 1024).toFixed(1) + ' KB';
files.forEach((f, i) => console.log(`${f.padEnd(20)} source ${kb(parts[i].length).padStart(8)}   without comments and indentation ${kb(rough(parts[i]).length).padStart(8)}`));
const css = /<style>([\s\S]*?)<\/style>/.exec(html)[1];
const gcss = css.slice(css.indexOf('graph looks'));
console.log(`graph CSS            source ${kb(gcss.length).padStart(8)}   without comments and indentation ${kb(rough(gcss).length).padStart(8)}`);
console.log(`mockup.html          ${kb(html.length)}`);
for (const [name, s] of Object.entries({ amdahl: 0, blocks: 1, stalls: 2 })) {
  const m = await import('./samples.mjs');
  console.log(`spec ${name.padEnd(8)} as JSON ${JSON.stringify(m.SAMPLES[s].spec).length} bytes`);
}
