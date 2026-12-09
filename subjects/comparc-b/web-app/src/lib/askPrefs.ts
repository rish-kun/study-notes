// The site wide settings of Ask AI (ratings/ask-ai/SPEC.md 6): which
// assistant, the prompt template, and whether the slide image is attached,
// under one key that no subject owns (askCore.ts SITE_PREFS_KEY), in the same
// blob shape as the course preferences (courseCore.ts). The home page's
// Settings panel edits all three; the Aa row here changes the assistant and
// the slide image.
//
// - Read once at load; a change made on the home page or in another part's
//   tab arrives through the storage event, so the next Ask uses it without a
//   reload.
// - Nothing is written until the reader changes something; every write is
//   read, merge, write (another tab may have changed the other field).
// - Storage blocked: the choice made in Aa lasts until the page is closed.
// - The prompt is the reader's own only where "Edit the prompt" is offered
//   (served over http or https, config.siteHome set: askCore.ts promptLink).
//   A saved offline copy, or a page on no site, uses the standard prompt.
// - The slide image goes to the clipboard only where the browser allows it
//   (CAN_COPY_IMAGE), or to the Study notes helper extension when it marked
//   the page (helperHere); elsewhere the Aa row has no such switch and Ask
//   sends text only, whatever is stored.

import project from '../../project.config.ts';
import { createStore } from './store';
import { parseBlob, writeSection } from './courseCore';
import { SITE_PREFS_KEY, STANDARD_TEMPLATE, askFromSection, askSectionOf, helperLink, helperPresent, imageCopyPossible, promptLink } from './askCore';
import type { AiId } from './askCore';

export interface AskPrefs {
  ai: AiId;
  prompt: string | null; // the reader's valid template, null for the standard one
  image: boolean; // attach the slide image; nothing stored reads as on
}

/** "Edit the prompt" link (the home page's #settings), or null when this copy uses the standard prompt. */
export const PROMPT_LINK: string | null =
  typeof location !== 'undefined' ? promptLink((project as { siteHome?: unknown }).siteHome, location.protocol) : null;

/** Whether this page can put the slide on the clipboard as a picture (askCore.ts imageCopyPossible); the Aa row shows the setting only then. */
export const CAN_COPY_IMAGE: boolean = (() => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const Item = (window as unknown as { ClipboardItem?: { supports?: (type: string) => boolean } }).ClipboardItem;
  let png = !!Item;
  try {
    if (Item && typeof Item.supports === 'function') png = Item.supports('image/png');
  } catch {
    png = false;
  }
  return imageCopyPossible({
    protocol: location.protocol,
    secure: !!window.isSecureContext,
    write: !!navigator.clipboard && typeof navigator.clipboard.write === 'function',
    item: !!Item,
    png,
  });
})();

/**
 * Whether the Study notes helper (skill/helper-extension) is on this page: it
 * marks <html data-sn-helper="1"> before the page's scripts run. Read at each
 * use, so a mark that comes late still counts.
 */
export function helperHere(): boolean {
  if (typeof document === 'undefined' || !document.documentElement) return false;
  return helperPresent(document.documentElement.getAttribute('data-sn-helper'));
}

/** The home page's install steps for the helper (#helper), or null where "Edit the prompt" has no link either. */
export const HELPER_LINK: string | null =
  typeof location !== 'undefined' ? helperLink((project as { siteHome?: unknown }).siteHome, location.protocol) : null;

function readRaw(): unknown {
  try {
    const raw = window.localStorage.getItem(SITE_PREFS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const read = (): AskPrefs => askFromSection(askSectionOf(readRaw()));

export const askPrefs = createStore<AskPrefs>(read());

/** The template an Ask uses now. */
export function askTemplate(): string {
  const p = askPrefs.get().prompt;
  return PROMPT_LINK && p ? p : STANDARD_TEMPLATE;
}

// read, merge, write: another tab may have changed the other fields
function write(change: Record<string, unknown>, keys: string[]): void {
  try {
    const blob = writeSection(parseBlob(readRaw()), 'ask', change, keys);
    window.localStorage.setItem(SITE_PREFS_KEY, JSON.stringify(blob));
  } catch {
    /* storage blocked or full: the choice lasts for this page */
  }
}

/** Choose the assistant for the whole site (the Aa row). */
export function setAskAi(ai: AiId): void {
  if (askPrefs.get().ai === ai) return;
  askPrefs.set({ ai });
  write({ ai }, ['ai']);
}

/** Attach the slide image or not, for the whole site (the Aa row); nothing stored reads as on. */
export function setAskImage(on: boolean): void {
  if (askPrefs.get().image === on) return;
  askPrefs.set({ image: on });
  write({ image: on }, ['image']);
}

// the home page, or another notes tab of this site, changed the settings
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== SITE_PREFS_KEY && e.key !== null) return;
    const next = read();
    const cur = askPrefs.get();
    if (next.ai !== cur.ai || next.prompt !== cur.prompt || next.image !== cur.image) askPrefs.set(next);
  });
}
