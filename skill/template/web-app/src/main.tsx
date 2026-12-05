import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './styles.css';
// Per work package overrides, in this order, after the frozen styles.css.
import './styles/blocks.css';
import './styles/figures.css';
import './styles/shell.css';
import './styles/study.css';
import './styles/search.css';
import './styles/links.css';
import './styles/motion.css';
import App from './App';
// After App, so slides.css keeps its place in the cascade (slide-window.css is scoped to .sw)
import SlideWindow, { SyncDebug, startNotesLink } from './components/SlideWindow';
import { isDeckUrl } from './lib/slideLink';

const where = { search: window.location.search, hash: window.location.hash };
const root = createRoot(document.getElementById('root')!);

// ?deck=1: the separate slides window (lib/slideLink.ts). It renders only the
// slide and never writes the reader's place or settings.
if (isDeckUrl(where.search, where.hash)) {
  root.render(<SlideWindow />);
} else {
  // before the first render: a reload with the slides out keeps the rail collapsed
  startNotesLink();
  root.render(<App />);
}

// ?debug=sync: which transports carry the slide link, in either window
if (/(?:^|[?#&])debug=sync(?:&|$)/.test(where.search + '&' + where.hash)) {
  const el = document.createElement('div');
  el.id = 'sync-debug';
  document.body.appendChild(el);
  createRoot(el).render(<SyncDebug />);
}

// Motion debug mode (?motion=debug, or motion=debug in the #hash): loaded and
// started only when asked for, so it costs nothing otherwise.
if (/(?:^|[?#&])motion=debug(?:&|$)/i.test(window.location.search + '&' + window.location.hash)) {
  import('./lib/motionDebug').then((m) => m.startMotionDebug());
}
