// Renders the Revise view to a string in node through Vite's SSR loader, with
// minimal browser stubs, to measure what the view builds (time and elements)
// with and without the Diagrams kind, and with figure notes open vs closed.
import path from 'node:path';
const APP = process.argv[2];
const { createServer } = await import(path.join(APP, 'node_modules/vite/dist/node/index.js'));
const mem = new Map();
const store = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), key: () => null, length: 0, clear() {} };
const noop = () => {};
const el = () => ({ setAttribute: noop, removeAttribute: noop, getAttribute: () => null, addEventListener: noop, removeEventListener: noop, appendChild: noop, style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, dataset: {}, querySelector: () => null, querySelectorAll: () => [] });
globalThis.window = globalThis;
globalThis.localStorage = store;
globalThis.sessionStorage = store;
globalThis.document = { ...el(), documentElement: el(), body: el(), head: el(), createElement: el, getElementById: () => null, fonts: undefined, visibilityState: 'visible', hidden: false };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop, removeEventListener: noop, addListener: noop });
globalThis.location = { hash: '', search: '', href: 'http://x/', pathname: '/' };
globalThis.history = { replaceState: noop, pushState: noop, state: null };
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.cancelAnimationFrame = noop;
globalThis.addEventListener = noop;
globalThis.removeEventListener = noop;
globalThis.innerWidth = 1440; globalThis.innerHeight = 900;
try { globalThis.navigator = { userAgent: 'node', platform: 'MacIntel', clipboard: {} }; } catch {}
const server = await createServer({ root: APP, configFile: path.join(APP, 'vite.config.js'), configLoader: 'native', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', ssr: { external: ['react', 'react-dom', 'katex'] }, plugins: [{ name: 'expose-for-measure', enforce: 'pre', transform(code, id) { if (id.endsWith('/components/Revise.tsx')) return code + '\nexport const __reviseStore = rev;\n'; if (id.endsWith('/components/Figure.tsx')) return code + '\nexport const __openNotes = openNotes;\n'; } }] });
try {
  const { createRequire } = await import('node:module');
  const req = createRequire(path.join(APP, 'package.json'));
  const React = req('react');
  const { renderToString } = req('react-dom/server');
  const R = await server.ssrLoadModule('/src/components/Revise.tsx');
  const C = await server.ssrLoadModule('/src/lib/content.ts');
  const figs = C.DOC.figures;
  console.log(`figures: ${figs.length} (${figs.filter((f) => f.graph).length} graphs), with a note: ${figs.filter((f) => f.explain && f.explain.length).length}`);
  const run = (label) => {
    let html = '';
    const t = [];
    for (let i = 0; i < 9; i++) {
      const t0 = performance.now();
      html = renderToString(React.createElement(R.Revise));
      t.push(performance.now() - t0);
    }
    t.sort((a, b) => a - b);
    const tags = (html.match(/<[a-zA-Z]/g) || []).length;
    console.log(`${label}: median ${t[4].toFixed(1)} ms over 9 renders, ${tags} elements, ${(html.length / 1024).toFixed(0)} KB of markup, ${(html.match(/class="fig-group/g) || []).length} figure cards, ${(html.match(/class="katex"/g) || []).length} KaTeX formulas`);
  };
  // module-level state, exposed by the transform above (no change to the app)
  const rev = R.__reviseStore;
  for (let i = 0; i < 4; i++) renderToString(React.createElement(R.Revise)); // warm caches (KaTeX, diagram URLs)
  run('Revise, default filters (Diagrams on, notes closed)');
  rev.set((x) => ({ kinds: { ...x.kinds, figure: false } }));
  run('Revise, Diagrams off (as before this change)');
  rev.set((x) => ({ kinds: { ...x.kinds, figure: true } }));
  const F = await server.ssrLoadModule('/src/components/Figure.tsx');
  for (const f of figs) F.__openNotes.add(f.id);
  run('Revise, Diagrams on with every note open (what an eager build would cost)');
  const graphs = figs.filter((f) => f.graph);
  if (graphs.length) {
    const G = await server.ssrLoadModule('virtual:notes-graphs');
    const all = () => React.createElement(React.Fragment, null, ...graphs.map((f) => React.createElement(G.GraphView, { key: f.id, fig: f, view: 'revise' })));
    for (let i = 0; i < 3; i++) renderToString(all());
    const t = [];
    let html = '';
    for (let i = 0; i < 9; i++) {
      const t0 = performance.now();
      html = renderToString(all());
      t.push(performance.now() - t0);
    }
    t.sort((a, b) => a - b);
    console.log(`all ${graphs.length} graphs drawn at once (an eager mount, before any resize redraw): median ${t[4].toFixed(1)} ms, ${(html.match(/<[a-zA-Z]/g) || []).length} elements; Revise mounts ${graphs.length} empty boxes instead and draws each when its chapter group nears the screen`);
  }
} finally {
  await server.close();
}
