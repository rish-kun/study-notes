import { useEffect, useReducer, useRef } from 'react';
import type { ReactNode } from 'react';
import { motionOK, waitForMotion } from '../lib/motion';

/* ------------------------------------------------------------------- modal
   One native modal <dialog> for every overlay (search, help, figure peek, link
   peek). The dialog traps focus and returns it to the opener when it closes,
   or to the notes (#main) when it was opened from the keyboard.

   Motion: the entrance is a CSS animation on [open] (motion.css). Every close
   request (Esc through the cancel event, a backdrop click, a close button, or
   the parent setting open=false) goes through one path: the parent's state
   turns false, the dialog gets data-closing, the reverse animation plays over
   --dur-1, and only then is close() called, so focus returns to the opener
   after the exit. Under reduced motion the dialog closes at once. The last
   children stay rendered while the exit plays, so the panel does not empty
   out before it fades. */

// Dialogs currently playing their exit, and callbacks waiting for all of them.
let closing = 0;
let waiters: (() => void)[] = [];

function settle() {
  if (closing > 0) return;
  const list = waiters;
  waiters = [];
  list.forEach((fn) => fn());
}

/** Runs fn once no dialog is open or closing (at once when none is). */
export function afterDialogsClosed(fn: () => void): void {
  waiters.push(fn);
  // a dialog closed this frame by a parent may not have started its exit yet
  requestAnimationFrame(() => {
    if (closing === 0 && !document.querySelector('dialog.modal[open]')) settle();
  });
}

export function Modal({
  open,
  onClose,
  label,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  // the children of the last open render, shown while the exit plays
  const lastChildren = useRef<ReactNode>(null);
  if (open) lastChildren.current = children;
  // bumps on every open or close, so a stale exit cannot close a reopened dialog
  const token = useRef(0);
  const isClosing = useRef(false);
  // re-render after the exit so the old children unmount
  const [, rerender] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const t = ++token.current;
    if (open) {
      if (isClosing.current) {
        // reopened during the exit: cancel it and keep the dialog up
        isClosing.current = false;
        closing--;
        d.removeAttribute('data-closing');
        settle();
      }
      if (!d.open) {
        try {
          d.showModal();
        } catch {
          d.setAttribute('open', '');
        }
      }
      return;
    }
    if (!d.open || isClosing.current) return;
    const finish = () => {
      if (t !== token.current) return; // reopened, or unmounted
      d.removeAttribute('data-closing');
      if (isClosing.current) {
        isClosing.current = false;
        closing--;
      }
      if (d.open) d.close();
      // a dialog opened from the keyboard (Cmd/Ctrl+K, /, ?) has no opener to
      // return focus to: keep focus in the notes instead of on the body, so
      // Tab and the arrow keys go on from the reading area
      const a = document.activeElement;
      if (!a || a === document.body || a === document.documentElement) {
        document.getElementById('main')?.focus({ preventScroll: true });
      }
      lastChildren.current = null;
      rerender();
      settle();
    };
    if (!motionOK()) {
      finish();
      return;
    }
    isClosing.current = true;
    closing++;
    d.setAttribute('data-closing', '');
    waitForMotion(d, 120).then(finish);
  }, [open]);

  // unmount while closing: release the counter so waiters still run
  useEffect(
    () => () => {
      token.current++;
      if (isClosing.current) {
        isClosing.current = false;
        closing--;
        settle();
      }
    },
    [],
  );

  // on the render that turns `open` off the element is still open: keep the
  // last children until the exit has played and close() has run
  const showing = open || isClosing.current || !!ref.current?.open;
  return (
    <dialog
      ref={ref}
      className={'modal ' + (className || '')}
      aria-label={label}
      onCancel={(e) => {
        // Esc: play the exit instead of the instant native close
        e.preventDefault();
        if (openRef.current) onCloseRef.current();
      }}
      onClose={() => {
        // the browser closed the dialog by itself (for example a second Esc
        // that it refuses to let the page cancel): keep the parent in step
        if (openRef.current) onCloseRef.current();
      }}
      onClick={(e) => {
        if (e.target === ref.current && openRef.current && !isClosing.current) onCloseRef.current();
      }}
    >
      {open ? children : showing ? lastChildren.current : null}
    </dialog>
  );
}
