import { ui, useStore } from '../lib/store';
import { MOD_CMD } from '../lib/shortcuts';
import { IS_MAC, altKey } from '../lib/keys';
import { HAS_SLIDES } from '../lib/slideSync';
import { SLIDE_DARK_ON } from '../lib/slideTone';
import { HAS_PIN_STRETCHES, SECTION_PIN_WIDTH_MESSAGE, useSectionPinsWide } from '../lib/sectionPins';
import { Modal } from './Modal';
import { IconClose } from './Icons';
import { GRAPH_HELP_ROWS } from 'virtual:notes-graphs';

/* -------------------------------------------------------------------- help */

// The Option (Alt) forms first: Vimium and similar extensions take the
// single keys, the modifier forms reach the page. Rows with only a single
// key keep it in the first column.
// [modifier forms (or the only key), single keys, what it does]
// Search and the ways back first (UX round 1): what a reader needs most once
// deep in the notes.
const FIND_SHORTCUTS: [string[], string[], string][] = [
  [[`${MOD_CMD} K`], ['/'], 'Search the notes'],
  [[altKey('B')], ['b'], 'Back to where you were'],
  [['g'], [], 'Back to the top'],
  [['Esc'], [], 'Close what is open'],
  [[`${MOD_CMD} /`], ['?'], 'Show this sheet'],
];

const SHORTCUTS: [string[], string[], string][] = [
  [[altKey('J')], ['j'], 'Next section'],
  [[altKey('K')], ['k'], 'Previous section'],
  [[altKey('S')], ['s'], 'Show or hide all solutions'],
  [[altKey('P')], ['p'], 'Notes or Practice'],
  [[altKey('R')], ['r'], 'Notes or Revise'],
  [[altKey('F')], ['f'], 'Focus: hide or show the contents'],
  [[altKey('T')], ['t'], 'Switch between your light and dark theme'],
  [[altKey('A')], ['a'], 'Ask ChatGPT or Claude about the selected text'],
  [['+', '-'], [], 'Larger or smaller text'],
  [['Left', 'Right'], [], 'Previous or next figure or slide in the large view'],
];

// Pinned diagrams (always shown): [modifier forms, single keys, what it does]
const PIN_SHORTCUTS: [string[], string[], string][] = [
  [[altKey('D')], ['d'], 'Pin or unpin the diagram you are reading'],
  [[altKey('D', true)], ['Shift D'], 'Unpin all pinned diagrams, or bring them back'],
  [[altKey('[', true), altKey(']', true)], [], 'Select the previous or next pinned diagram'],
  [[altKey('A', true)], [], 'Show one or all pinned diagrams'],
  [[altKey('O', true)], [], 'Open the selected pinned diagram large'],
  [['Enter'], [], 'On a pinned diagram: open it large'],
];

// A page with figures beside passages (lib/sectionPins.ts):
// Option D also keeps the one beside the passage, and Option H hides it
const PIN_ROWS: [string[], string[], string][] = HAS_PIN_STRETCHES
  ? [
      [[altKey('D')], ['d'], 'Pin or unpin the diagram you are reading, or keep the one beside the passage'],
      [[altKey('H')], ['h'], 'Hide or show the diagram beside this passage'],
      ...PIN_SHORTCUTS.slice(1),
    ]
  : PIN_SHORTCUTS;

// The side panel on the right (slides and pinned diagrams), always shown:
// [modifier forms, single keys, what it does]
// The panel's own keys; the pin chords are listed once, under Pinned
// diagrams (UX round 1). Option forms first.
const PANEL_SHORTCUTS: [string[], string[], string][] = [
  [[altKey('P', true)], [], 'Move focus into the side panel, and back'],
  [['Esc'], [], 'In the side panel: back to your reading'],
  [[altKey('\u2190', true), altKey('\u2192', true)], [], 'Move the edge of the side panel left or right'],
  [[altKey('\u2191', true), altKey('\u2193', true)], [], 'Move the divider under the slide up or down'],
  [[altKey('0', true)], [], "Reset the side panel's size"],
  [[IS_MAC ? '\u2325 scroll' : 'Alt+scroll'], [], 'Over the side panel: resize it'],
  [['Tab'], [], 'On a divider: arrows resize, Enter resets'],
];

// Shown only when the page carries the lecture slides, in their own table
// with the Option (Alt) forms first: Vimium and similar extensions take the
// single keys (o, L, and [[ or ]] as page keys), the modifier forms reach the page.
// [modifier forms, single keys, what it does]
const SLIDE_SHORTCUTS: [string[], string[], string][] = [
  [[altKey('L')], ['l'], 'Show or hide the lecture slides'],
  // UX round 4: the plain [ ] and . are not listed; they did not reach the page in
  // Helium, so only the Option forms are advertised (the plain keys still work where they arrive)
  [[altKey(']'), altKey('[')], [], 'Next or previous slide, held until you follow again'],
  [[altKey('.')], [], 'Follow your reading again'],
  [[altKey('O')], ['o'], 'Open the slide large'],
  [[altKey('L', true)], ['Shift L'], 'Move the slides to a separate window, or bring them back'],
  [['Enter'], [], 'In the large slide view: show it in the notes'],
];

// Slide colours (lib/slideTone.ts): listed only where the page has dark slides
const SLIDE_TONE_ROW: [string[], string[], string] = [[altKey('T', true)], ['Shift T'], 'Slide colours: light or dark'];
const SLIDE_ROWS = SLIDE_DARK_ON ? [...SLIDE_SHORTCUTS.slice(0, -1), SLIDE_TONE_ROW, ...SLIDE_SHORTCUTS.slice(-1)] : SLIDE_SHORTCUTS;

// The five tables share fixed columns (HS1); only the first shows its header
// row, the others keep it for screen readers.
function KeyTable({ rows, head = false }: { rows: [string[], string[], string][]; head?: boolean }) {
  return (
    <table className="help-table">
      <colgroup>
        <col className="help-col-key" />
        <col className="help-col-single" />
        <col />
      </colgroup>
      <thead className={head ? undefined : 'help-thead-sr'}>
        <tr>
          {['Shortcut', 'Single key', 'Action'].map((t) => (
            <th key={t} scope="col">
              {head ? t : <span className="sr-only">{t}</span>}
            </th>
          ))}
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
  const wide = useSectionPinsWide();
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
        <KeyTable rows={FIND_SHORTCUTS} head />
        <h3 className="help-sub">Reading</h3>
        <KeyTable rows={SHORTCUTS} />
        <h3 className="help-sub">Side panel</h3>
        <KeyTable rows={PANEL_SHORTCUTS} />
        <h3 className="help-sub">Pinned diagrams</h3>
        <KeyTable rows={PIN_ROWS} />
        {HAS_PIN_STRETCHES && !wide && <p className="help-note">{SECTION_PIN_WIDTH_MESSAGE}</p>}
        {HAS_SLIDES && (
          <>
            <h3 className="help-sub">Lecture slides</h3>
            <KeyTable rows={SLIDE_ROWS} />
          </>
        )}
        {/* the keys of a graph's plot (components/Graph.tsx): only on a page with graphs */}
        {GRAPH_HELP_ROWS.length > 0 && (
          <>
            <h3 className="help-sub">Graphs</h3>
            <KeyTable rows={GRAPH_HELP_ROWS} />
          </>
        )}
        <p className="help-note">
          If a single key does nothing, an extension such as Vimium has taken it. The {IS_MAC ? 'Option (\u2325)' : 'Alt'} shortcuts always work. In the slides window, {altKey('F')} is full screen.
        </p>
        <p className="help-note">
          Your place, grades and settings are saved in this browser only. Print shows every solution.
        </p>
        <p className="help-note">
          Ask opens ChatGPT or Claude in a new tab with the text you selected, your prompt, the subject and topic it is from, and what the text needs around it: its question, the section's key idea or the paragraph before it, a caption or a table header. Nothing leaves this page until you click Ask or press {altKey('A')}. Aa chooses which of the two. With Attach the slide image on, Ask also copies the slide to your clipboard, or, with the Study notes helper extension installed, the helper attaches it in the chat; it reaches the assistant only when you paste it or press Send.
        </p>
      </div>
    </Modal>
  );
}
