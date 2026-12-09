// Ask AI about a selection (ratings/ask-ai/SPEC.md, DECISIONS.md): the Ask
// button at the selection (mounted once, in document.body) and the Aa row.
// The tracker, the context and the placement are in lib/ask.ts.

import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../lib/store';
import { MOD_CMD, altKey } from '../lib/keys';
import { AI_IDS, AI_NAME } from '../lib/askCore';
import { CAN_COPY_IMAGE, HELPER_LINK, PROMPT_LINK, askPrefs, helperHere, setAskAi, setAskImage } from '../lib/askPrefs';
import { HAS_SLIDE_MAP } from '../lib/slides';
import { askClick, askUi, currentAsk, placeAsk, startAskTracker, watchLayout } from '../lib/ask';

/** The Ask button: a real link, shown while a selection in the notes is valid. */
export function AskAI() {
  const shown = useStore(askUi, (s) => s.shown);
  const gen = useStore(askUi, (s) => s.gen);
  const ai = useStore(askPrefs, (s) => s.ai);
  const prompt = useStore(askPrefs, (s) => s.prompt);
  const image = useStore(askPrefs, (s) => s.image);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => startAskTracker(), []);
  // placed before the first paint, and again whenever the label or the layout may change
  useLayoutEffect(() => {
    if (shown && ref.current) placeAsk(ref.current);
  }, [shown, gen, ai, prompt, image]);
  useEffect(() => {
    if (!shown) return;
    return watchLayout(() => {
      if (ref.current) placeAsk(ref.current);
    });
  }, [shown]);

  const ask = shown ? currentAsk() : null;
  if (!ask) return null;
  const name = AI_NAME[ai];
  const copy = ask.mode === 'copy';
  const helper = ask.attach === 'helper';
  return createPortal(
    <div className="ask-float" ref={ref}>
      <a
        className="ask-btn"
        id="ask-btn"
        href={ask.url}
        target="_blank"
        rel="noopener noreferrer"
        data-ai={ai}
        data-mode={ask.mode}
        data-slide={ask.slide || undefined}
        data-attach={ask.attach || undefined}
        aria-label={
          copy
            ? `Copy prompt, open ${name}, in a new tab. The selection is too long for a link.` +
              (helper ? ' The Study notes helper puts the prompt and the slide image in the message box there.' : '')
            : `Ask ${name} about the selected text, opens a new tab` +
              (helper ? ', and attaches the slide image there' : ask.slide ? ', and copies the slide image to paste there' : '')
        }
        aria-keyshortcuts="Alt+A"
        title={
          copy
            ? helper
              ? `This selection is too long for a link. The prompt is copied and ${name} opens; the Study notes helper puts the prompt and the slide image in its message box.`
              : `This selection is too long for a link. The prompt is copied and ${name} opens: paste it there.`
            : `Ask ${name} about the selected text (${altKey('A')}). Opens a new tab.` +
              (helper
                ? ' The Study notes helper attaches the slide image there.'
                : ask.slide
                  ? ` The slide image is copied too: press ${MOD_CMD}+V in the chat to attach it.`
                  : '')
        }
        onClick={(e) => askClick(e)}
      >
        {copy ? `Copy prompt, open ${name}` : `Ask ${name}`}
      </a>
    </div>,
    document.body,
  );
}

/**
 * The Aa row: the assistant for the whole site, where the prompt is edited,
 * and "Attach the slide image" (only where the page can copy a picture or
 * the Study notes helper is on the page, and the notes have slides mapped),
 * with a line under it: the helper attaches the slide, or a link to its
 * install steps on the home page.
 */
export function AskAiRow() {
  const ai = useStore(askPrefs, (s) => s.ai);
  const image = useStore(askPrefs, (s) => s.image);
  const helper = helperHere();
  return (
    <>
      <div className="opt-row ask-row">
        <span className="opt-label" id="opt-ask">
          Ask AI
        </span>
        <div className="seg" role="group" aria-labelledby="opt-ask">
          {AI_IDS.map((id) => (
            <button key={id} type="button" aria-pressed={ai === id} onClick={() => setAskAi(id)}>
              {AI_NAME[id]}
            </button>
          ))}
        </div>
      </div>
      {PROMPT_LINK ? (
        <a className="ask-edit" href={PROMPT_LINK} target="_blank" rel="noopener">
          Edit the prompt
        </a>
      ) : (
        <p className="opt-note ask-note">This copy uses the standard prompt.</p>
      )}
      {(CAN_COPY_IMAGE || helper) && HAS_SLIDE_MAP && (
        <div className="opt-row ask-image-row">
          <button
            type="button"
            role="switch"
            aria-checked={image}
            className="switch"
            title={
              helper
                ? 'Ask also sends the slide the text follows: the Study notes helper attaches it in the chat'
                : `Ask also copies the slide the text follows: press ${MOD_CMD}+V in the chat to attach it`
            }
            onClick={() => setAskImage(!image)}
          >
            <span className="switch-track" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
            <span className="switch-label">Attach the slide image</span>
          </button>
        </div>
      )}
      {HAS_SLIDE_MAP &&
        (helper ? (
          <p className="opt-note ask-note ask-helper">Slide attached automatically by the Study notes helper</p>
        ) : HELPER_LINK ? (
          <a className="ask-edit ask-helper" href={HELPER_LINK} target="_blank" rel="noopener">
            Install the Study notes helper to attach the slide automatically
          </a>
        ) : null)}
    </>
  );
}
