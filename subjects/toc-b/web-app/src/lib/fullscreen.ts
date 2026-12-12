// Full screen for the separate slides window (components/SlideWindow.tsx).
// No imports, so scripts can test it in Node with a fake document.
//
// The request runs synchronously inside the click or key handler that calls
// toggleFullscreen: nothing is awaited or delayed before it, or the browser no
// longer sees the reader's gesture. The standard form is tried first, then the
// webkit one. A refusal (a rejected promise, a throw, no API at all, or the old
// webkit form that returns nothing and changes nothing) calls onRefused, so the
// window can say how else to fill the screen. Whether the page IS in full
// screen comes only from the fullscreenchange event (inFullscreen() there).

type FsDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FsRoot = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

const isThenable = (p: unknown): p is Promise<void> => !!p && typeof (p as Promise<void>).then === 'function';

/** The page is in full screen (standard or webkit). */
export function inFullscreen(): boolean {
  const d = document as FsDoc;
  return !!(d.fullscreenElement || d.webkitFullscreenElement);
}

/** How long the old webkit form (no promise) gets before no change counts as refused. */
export const WEBKIT_GRACE_MS = 1500;

/** Full screen on or off. Call it straight from the click or key handler. */
export function toggleFullscreen(onRefused: () => void): void {
  const d = document as FsDoc;
  if (inFullscreen()) {
    try {
      const p = d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.();
      if (isThenable(p)) p.catch(() => undefined);
    } catch {
      /* already leaving */
    }
    return;
  }
  const el = document.documentElement as FsRoot;
  let p: unknown;
  try {
    if (typeof el.requestFullscreen === 'function') p = el.requestFullscreen();
    else if (typeof el.webkitRequestFullscreen === 'function') p = el.webkitRequestFullscreen();
    else {
      onRefused();
      return;
    }
  } catch {
    onRefused();
    return;
  }
  if (isThenable(p)) p.catch(() => onRefused());
  else setTimeout(() => !inFullscreen() && onRefused(), WEBKIT_GRACE_MS);
}
