import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { optimizeSvg } from './scripts/svg-optimize.ts';
import { appConfig, loadProject } from './scripts/project-env.ts';
import { courseIdOf, coursePrefsKey } from './src/lib/courseCore.ts';
import { projectTone } from './src/lib/slideToneCore.ts';
import { badgeIndexHtml, projectBadge } from './scripts/subject-icon.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, 'src');

// The active project (scripts/project-env.ts): NOTES_PROJECT_FILE, NOTES_PROJECT=<id>,
// ../notes.config.ts or project.config.ts. Run with `vite build --configLoader native`
// so Vite writes no temporary config bundle into node_modules.
const ENV = await loadProject();
const project = ENV.config;
const CONTENT_DIR = ENV.content;

// Every import of project.config(.ts) gets a plain data copy of the active
// config (no checker data, merge plan, paths or deck file locations).
function activeProject() {
  const ID = '\0notes-project-config';
  return {
    name: 'notes-active-project',
    enforce: 'pre',
    resolveId(source) {
      return /(^|\/)project\.config(\.ts)?$/.test(source) ? ID : null;
    },
    load(id) {
      return id === ID ? `export default ${JSON.stringify(appConfig(project))};\n` : null;
    },
  };
}

// "virtual:notes-widget-packs" (the old name with an "os" prefix still
// resolves, for packs written before the template): the WIDGETS arrays of the packs named in
// config.widgetPacks, in config order. A pack the config does not name is
// never imported.
function widgetPacks() {
  const IDS = ['virtual:notes-widget-packs', 'virtual:osnotes-widget-packs'];
  const RESOLVED = '\0notes-widget-packs';
  return {
    name: 'notes-widget-packs',
    resolveId(source) {
      return IDS.includes(source) ? RESOLVED : null;
    },
    load(id) {
      if (id !== RESOLVED) return null;
      const lines = ENV.packs.map((p, i) => `import { WIDGETS as p${i} } from ${JSON.stringify(p.entry)};`);
      return `${lines.join('\n')}\nexport const PACK_NAMES = ${JSON.stringify(ENV.packs.map((p) => p.spec))};\nexport const PACK_WIDGETS = [${ENV.packs.map((_, i) => `...p${i}`).join(', ')}];\n`;
    },
  };
}

// "virtual:notes-graphs" (ratings/graphs/SPEC.md 9.4): components/Graph.tsx
// when a part file of the config has a :::graph block (or its aliases chart
// and plot), else components/GraphStub.tsx, which draws nothing. A page
// without graphs therefore carries none of the renderer, its look store or
// styles/graphs.css. publish.ts checks the built file for the renderer.
const RE_GRAPH_BLOCK = /^\s{0,3}:::+\s*(?:graph|chart|plot)\b/im;
function partsHaveGraphs(parts = project.parts, dir = CONTENT_DIR) {
  return parts.some((p) => {
    const f = path.join(dir, `${p.file}.md`);
    return fs.existsSync(f) && RE_GRAPH_BLOCK.test(fs.readFileSync(f, 'utf8'));
  });
}
function notesGraphs() {
  const ID = 'virtual:notes-graphs';
  const RESOLVED = '\0notes-graphs';
  return {
    name: 'notes-graphs',
    resolveId(source) {
      return source === ID ? RESOLVED : null;
    },
    load(id) {
      if (id !== RESOLVED) return null;
      const file = path.join(SRC, 'components', partsHaveGraphs() ? 'Graph.tsx' : 'GraphStub.tsx');
      return `export * from ${JSON.stringify(file)};\n`;
    },
  };
}

// Widget packs outside this web-app. "@notes/<path>" names a module of this
// app's src (for example "@notes/widgets/ui"). A pack written inside another
// copy of this app (relative imports such as "../ui" or "../../lib/widgetBus")
// gets this app's module whenever the same file exists here, so the widget
// bus, titles, keys and Render are shared with the page; files that exist
// only in the other copy (the pack's own logic and styles) stay where they are.
function packImports() {
  const foreignSrc = new Map();
  const srcRootOf = (file) => {
    let dir = path.dirname(file);
    while (dir !== path.dirname(dir)) {
      if (foreignSrc.has(dir)) return foreignSrc.get(dir);
      if (path.basename(dir) === 'src' && fs.existsSync(path.join(dir, 'lib', 'widgetBus.ts'))) {
        foreignSrc.set(dir, dir);
        return dir;
      }
      dir = path.dirname(dir);
    }
    return null;
  };
  return {
    name: 'notes-pack-imports',
    enforce: 'pre',
    async resolveId(source, importer, opts) {
      if (source.startsWith('@notes/')) {
        return this.resolve(path.join(SRC, source.slice('@notes/'.length)), path.join(SRC, 'index.ts'), { ...opts, skipSelf: true });
      }
      if (!importer || !source.startsWith('.') || importer.startsWith(SRC + path.sep) || importer.startsWith('\0')) return null;
      if (importer.includes(`${path.sep}node_modules${path.sep}`)) return null;
      const r = await this.resolve(source, importer, { ...opts, skipSelf: true });
      if (!r || r.external) return r;
      const [file, query] = r.id.split('?');
      if (file.startsWith(SRC + path.sep)) return r;
      // only for code that sits inside another copy of this app
      const root = srcRootOf(file);
      if (!root || root === SRC || srcRootOf(importer) !== root) return r;
      const mine = path.join(SRC, path.relative(root, file));
      return fs.existsSync(mine) ? (query ? `${mine}?${query}` : mine) : r;
    },
  };
}

// The content globs of src/lib/content.ts ("@content/...") get a glob base of
// the content folder, so their keys stay short ("./slides/L3-1.webp") wherever
// the content lives. content.ts reads only the file names of the keys.
function contentGlobBase() {
  const FILE = path.join(SRC, 'lib', 'content.ts');
  const base = path.relative(path.dirname(FILE), CONTENT_DIR).split(path.sep).join('/');
  return {
    name: 'notes-content-glob-base',
    enforce: 'pre',
    transform(code, id) {
      if (id.split('?')[0] !== FILE) return null;
      const out = code.replace(/import\.meta\.glob\((['"])@content\/([^'"]*)\1,\s*\{/g, (_m, q, rest) => `import.meta.glob(${q}@content/${rest}${q}, { base: ${JSON.stringify(base)},`);
      return out === code ? null : { code: out, map: null };
    },
  };
}

// index.html placeholders: %NOTES_TITLE% (page title), %NOTES_STORE% (storage
// prefix), %NOTES_COURSE_PREFS% (the course's shared preferences key, or
// '' without a course: src/lib/courseCore.ts, UX round 5) and
// %NOTES_SLIDE_TONE% (the reader's starting slide colours from the project's
// slideDark.default, or 'off' when slideDark is false or there are no slides:
// src/lib/slideToneCore.ts). The icon link (a 64 px data:image/png) becomes
// the subject's icon: the default icon with a badge of iconBadge, or the
// subject title's initials, in 64, 32 and 16 px (scripts/subject-icon.ts).
function projectHtml() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return {
    name: 'notes-project-html',
    transformIndexHtml(html) {
      const courseId = courseIdOf(project.course);
      const hasSlides = fs.existsSync(path.join(CONTENT_DIR, 'slides', 'index.json'));
      const slideTone = hasSlides ? projectTone(project.slideDark) : 'off';
      const out = html
        .replaceAll('%NOTES_TITLE%', esc(project.pageTitle))
        .replaceAll('%NOTES_STORE%', project.storagePrefix)
        .replaceAll('%NOTES_COURSE_PREFS%', courseId ? coursePrefsKey(courseId) : '')
        .replaceAll('%NOTES_SLIDE_TONE%', slideTone);
      return badgeIndexHtml(out, projectBadge(project));
    },
  };
}

// Diagram SVGs (web-content/diagrams/*.svg, written by tex/extract_diagrams.py)
// are bundled through scripts/svg-optimize.ts: rounded, relative path data,
// merged glyphs and clip paths, no default attributes (about 43 percent of
// the raw size). The files on disk stay as extracted. NOTES_SVG_RAW=1
// bundles them untouched (for comparisons).
function optimizedDiagrams() {
  const DIAG_DIR = path.join(CONTENT_DIR, 'diagrams') + path.sep;
  const raw = (process.env.NOTES_SVG_RAW || process.env.OSNOTES_SVG_RAW) === '1';
  return {
    name: 'notes-optimized-diagrams',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?');
      if (query !== 'raw' || !file.endsWith('.svg') || !path.resolve(file).startsWith(DIAG_DIR)) return null;
      const src = fs.readFileSync(file, 'utf8');
      const out = raw ? src : optimizeSvg(src);
      return { code: `export default ${JSON.stringify(out)};`, map: null };
    },
  };
}

// KaTeX ships every font as woff2, woff and ttf. Only woff2 is needed, and
// inlining all three would triple the font weight of the single file.
function katexWoff2Only() {
  return {
    name: 'katex-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (!/katex(\.min)?\.css/.test(id)) return null;
      return {
        code: code.replace(/,\s*url\([^)]+\.(?:woff|ttf)\)\s*format\("[^"]+"\)/g, ''),
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    activeProject(),
    widgetPacks(),
    notesGraphs(),
    packImports(),
    contentGlobBase(),
    projectHtml(),
    optimizedDiagrams(),
    katexWoff2Only(),
    react(),
    viteSingleFile({ removeViteModuleLoader: true }),
  ],
  resolve: { alias: { '@content': CONTENT_DIR }, dedupe: ['react', 'react-dom', 'katex'] },
  server: { fs: { allow: ['..', CONTENT_DIR, ...ENV.packs.map((p) => path.dirname(p.entry))] } },
  build: {
    target: 'es2020',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 100_000,
    reportCompressedSize: false,
    // no plugin timing report: the slow part is reading content (OneDrive), not a plugin
    rolldownOptions: { checks: { pluginTimings: false } },
  },
});
