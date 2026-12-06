import { ui, useStore } from '../lib/store';
import { MOD_CMD } from '../lib/shortcuts';
import { IS_MAC, altKey } from '../lib/keys';
import { HAS_SLIDES } from '../lib/slideSync';
import { Modal } from './Modal';
import { IconClose } from './Icons';

/* -------------------------------------------------------------------- help */

// The Option (Alt) forms first: Vimium and similar extensions take the
// single keys, the modifier forms reach the page. Rows with only a single
// key keep it in the first column.
// [modifier forms (or the only key), single keys, what it does]
// Search and the ways back first (UX round 1): what a reader needs most once
// deep in the notes.
const FIND_SHORTCUTS: [string[], string[], string][] = [
  [[`${MOD_CMD} K`], ['/'], 'Search the notes'],
  [[altKey('B')], ['b'], 'Back to where you were before the last jump'],
  [['g'], [], 'Back to top'],
  [['Esc'], [], 'Close search, figure, slide or this sheet'],
  [[`${MOD_CMD} /`], ['?'], 'Open this sheet (also the ? button in the top bar)'],
];

const SHORTCUTS: [string[], string[], string][] = [
  [[altKey('J')], ['j'], 'Next section'],
  [[altKey('K')], ['k'], 'Previous section'],
  [[altKey('S')], ['s'], 'Show or hide all solutions'],
  [[altKey('P')], ['p'], 'Switch between notes and practice questions'],
  [[altKey('R')], ['r'], 'Switch between notes and revision'],
  [[altKey('F')], ['f'], 'Focus mode: hide the contents (also the Focus button in the top bar)'],
  [[altKey('T')], ['t'], 'Switch between light and dark'],
  [['+', '-'], [], 'Larger or smaller text'],
  [['Left', 'Right'], [], 'Previous or next figure or slide, when one is shown large'],
];

// Pinned diagrams (always shown): [modifier forms, single keys, what it does]
const PIN_SHORTCUTS: [string[], string[], string][] = [
  [[altKey('D')], ['d'], 'Pin or unpin the diagram you are reading (or the one open large)'],
  [[altKey('D', true)], ['Shift D'], 'Unpin all pinned diagrams, or bring them back'],
  [[altKey('[', true), altKey(']', true)], [], 'Select the previous or next pinned diagram'],
  [[altKey('A', true)], [], 'Show one or all pinned diagrams'],
  [[altKey('O', true)], [], 'Open the selected pinned diagram large'],
  [['Enter'], [], 'On a pinned picture: open it large'],
];

// The side panel on the right (slides and pinned diagrams), always shown:
// [modifier forms, single keys, what it does]
// The panel's own keys; the pin chords are listed once, under Pinned
// diagrams (UX round 1). Option forms first.
const PANEL_SHORTCUTS: [string[], string[], string][] = [
  [[altKey('P', true)], [], 'Move keyboard focus into the side panel (the slide, or the selected pinned diagram); again to go back to your reading position'],
  [['Esc'], [], 'In the side panel: back to your reading position (so does Shift Tab from its edge)'],
  [[altKey('\u2190', true), altKey('\u2192', true)], [], 'Move the edge of the side panel left or right'],
  [[altKey('\u2191', true), altKey('\u2193', true)], [], 'Move the divider under the slide up or down'],
  [[altKey('0', true)], [], 'Reset both to automatic'],
  [[IS_MAC ? '\u2325 scroll' : 'Alt+scroll'], [], 'Over the panel. Sideways: panel width. Up and down: slide height'],
  [['Tab'], [], 'To a divider, then arrows, Home, End and Enter: fine steps, limits, reset'],
];

// Shown only when the page carries the lecture slides, in their own table
// with the Option (Alt) forms first: Vimium and similar extensions take the
// single keys (o, L, and [[ or ]] as page keys), the modifier forms reach the page.
// [modifier forms, single keys, what it does]
const SLIDE_SHORTCUTS: [string[], string[], string][] = [
  [[altKey('L')], ['l'], 'Show or hide the lecture slides'],
  // UX round 4: the plain [ ] and . are not listed; they did not reach the page in
  // Helium, so only the Option forms are advertised (the plain keys still work where they arrive)
  [[altKey(']'), altKey('[')], [], 'Next or previous slide (holds it until you follow again)'],
  [[altKey('.')], [], 'Follow your reading again'],
  [[altKey('O')], ['o'], 'Open the slide large'],
  [[altKey('L', true)], ['Shift L'], 'Move the slides to a separate window, or bring them back'],
  [['Enter'], [], 'In the large slide view: go to where the notes explain it'],
];

function KeyTable({ rows }: { rows: [string[], string[], string][] }) {
  return (
    <table className="help-table">
      <thead>
        <tr>
          <th scope="col">Key</th>
          <th scope="col">Or the single key</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([mods, keys, what]) => (
          <tr key={what}>
            <td className="help-keys">
              <Keys keys={mods} />
            </td>
            <td className="help-keys">
              {keys.length > 0 ? <Keys keys={keys} /> : <span className="sr-only">none</span>}
            </td>
            <td>{what}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <>
      {keys.map((k, i) => (
        <span key={k}>
          {i > 0 && <span className="help-or"> or </span>}
          <kbd>{k}</kbd>
        </span>
      ))}
    </>
  );
}

export function HelpDialog() {
  const open = useStore(ui, (s) => s.help);
  const close = () => ui.set({ help: false });
  return (
    <Modal open={open} onClose={close} label="Keyboard shortcuts" className="help-modal">
      <div className="help-box">
        <div className="help-head">
          <h2>Keyboard shortcuts</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close} autoFocus>
            <IconClose />
          </button>
        </div>
        <h3 className="help-sub">Search and return</h3>
        <KeyTable rows={FIND_SHORTCUTS} />
        <h3 className="help-sub">Reading</h3>
        <KeyTable rows={SHORTCUTS} />
        <h3 className="help-sub">Side panel</h3>
        <KeyTable rows={PANEL_SHORTCUTS} />
        <h3 className="help-sub">Pinned diagrams</h3>
        <KeyTable rows={PIN_SHORTCUTS} />
        {HAS_SLIDES && (
          <>
            <h3 className="help-sub">Lecture slides</h3>
            <KeyTable rows={SLIDE_SHORTCUTS} />
          </>
        )}
        <p className="help-note">
          The {IS_MAC ? 'Option (\u2325)' : 'Alt'} forms always reach the page. If a single key does nothing (an extension such as Vimium may take it), use the {IS_MAC ? 'Option' : 'Alt'} form. In the separate slides window, {altKey('F')} is full screen.
        </p>
        <p className="help-note">
          Progress, theme and text size are saved in this browser only. Printing the page shows every solution.
        </p>
      </div>
    </Modal>
  );
}
