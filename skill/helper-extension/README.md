# Study notes helper

A small browser extension for Chrome, Helium and other Chromium browsers.
When you press **Ask ChatGPT** or **Ask Claude** in your study notes, the chat
opens with the prompt typed in, as before, and the helper attaches the
lecture slide the text follows to the message box. When the question is too
long for a link (the notes copy the prompt and open a plain new chat), the
helper also puts the prompt in the message box, in place of any old unsent
draft ChatGPT brings back. You only press Send.

Without the helper the notes copy the slide to the clipboard and you press
Cmd+V (Ctrl+V) in the chat yourself. Neither ChatGPT nor Claude takes a
picture through a link, so a page cannot do this on its own.

## Install (once)

1. Download `study-notes-helper.zip` from the Settings section of the notes'
   home page and unzip it (or use this folder, `skill/helper-extension/`, as it
   is). Keep the folder where it is: the browser loads it from there.
2. Open `helium://extensions` in Helium, or `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `study-notes-helper` folder (the one
   that holds `manifest.json`).
5. For saved offline copies (notes opened from a file): click **Details** on
   the helper and turn on **Allow access to file URLs**.
6. Reload any notes tab that was already open.

In the notes, Aa now reads "Slide attached automatically by the Study notes
helper" under "Attach the slide image", and the home page's Settings says the
same. To remove the helper, click **Remove** on its card in the extensions
page.

## What it can see and do

- **Permissions:** `storage` only. No host permissions, no background script,
  no remote code, no network requests of its own.
- **Where it runs:** content scripts on the notes pages
  (`https://rish-kun.github.io/study-notes/*`, `http://localhost/*`, `http://127.0.0.1/*`,
  and `file:///*` when you allow file URLs) and on `https://chatgpt.com/*` and
  `https://claude.ai/*`.
- **On a notes page** it sets `data-sn-helper="1"` on `<html>` so the page
  knows it is there, and listens for one message the page posts to its own
  window when you press Ask: `{type: "study-notes-helper/slide", v: 1, token,
  ai, png, text}` (`text`: the whole prompt in copy mode, else empty). It
  checks the window, the origin, the type, the token, that `png` is a PNG
  data URL (at most 8 MB) and that `text` is a string of at most 100,000
  characters, keeps them in the extension's own storage under `sn:<token>`
  and answers `{type: "study-notes-helper/ack", token, ok, text}` (`text`
  true when it kept a prompt). A slide waits at most three minutes, and at
  most three wait at once.
- **On ChatGPT or Claude** it does nothing unless the address ends with
  `#sn=<token>` (the notes add it to the Ask link). It removes the token from
  the address at once (so a reload attaches nothing again), takes the slide
  out of storage (deleting it), waits until the message box is ready (the
  link's prompt typed in and the composer unchanged for half a second, at
  most 20 seconds), and attaches the slide. An attempt counts only when the
  slide's preview shows in the composer and stays; otherwise it tries again
  (below). It never presses Send and never clicks. With the link's prompt
  (`?q=`) it never touches the text.
- **Copy mode** (a prompt too long for a link: the plain new chat page, no
  `?q=`): ChatGPT may show the last unsent draft there, even one from another
  question. Once the box is ready the helper replaces whatever it holds with
  the prompt: it focuses the box, selects all of it and inserts the prompt
  with `document.execCommand('insertText')`, as the browser's own editing
  does. It counts only when the box shows exactly the prompt (white space
  ignored) and keeps it; a draft the page puts back is replaced by a second
  attempt. Then it attaches the slide. It does not paste the prompt: a long
  pasted text can become a file in the chat, which the helper could not take
  back without a click.
- **When attaching fails** it puts the slide on the clipboard and shows a
  small note at the bottom right: "Press Cmd+V to attach the slide" (with a
  "Copy the slide" button when the clipboard could not be written, for
  example while the tab is in the background).
- **When the prompt cannot be put in** (copy mode) it leaves the box as it
  was (an attempt that changed it is undone), puts the prompt on the
  clipboard and the note says "Press Cmd+V to paste the prompt. The slide is
  attached", or, when the slide failed too, "Press Cmd+V to paste the prompt,
  then click Copy the slide and press Cmd+V again to attach it" (one
  clipboard: the slide waits for the button, and the first paste does not
  close the note).

## Files

| File | What |
|---|---|
| `manifest.json` | Manifest V3: the two content scripts and `storage` |
| `core.js` | The rules both scripts share, with no browser calls: the message check, the token, expiry, the attempts, the preview check, the waiting and retrying (`readyLoop`, `attachLoop`), and **every selector** (`SELECTORS`) |
| `notes.js` | On the notes pages: the mark, the message, storage |
| `chat.js` | On ChatGPT and Claude: the token, waiting, the prompt in copy mode, attaching, the fallback note |

Checks (node, no browser): `node skill/scripts/helper.check.ts` runs
`core.js` and `notes.js` in `node:vm`, runs the waiting and retrying on a
made-up clock and `chat.js` on a made-up ChatGPT page (link mode, and copy
mode with an old draft, a draft put back late, an insert the page ignores or
changes, no slide, no box), and checks the
manifest and that the notes app's side (`web-app/src/lib/askCore.ts`) speaks
the same protocol.

## When ChatGPT or Claude change their page

Everything the helper looks for is in `SELECTORS` in `core.js` (and the remove
button label `REMOVE_LABEL` next to it):

| Site | Message box (`editor`) | Holds the attachments (`composer`) | File input (`fileInput`) | The attachment's preview (`preview`) |
|---|---|---|---|---|
| ChatGPT | `#prompt-textarea` | `form`, `[data-type="unified-composer"]` | `form input[type="file"]`, any `input[type="file"]` | `img[src^="blob:"]`, `img[src^="data:image/"]`, an `img` whose `alt` names `lecture-slide` or reads "uploaded image", a `button` labelled "remove file" or with the file name |
| Claude | `div.ProseMirror[contenteditable="true"]`, `[contenteditable][role="textbox"]` | `fieldset`, `form` | `input[data-testid="file-upload"]`, any `input[type="file"]` | `img[src^="blob:"]`, `img[src^="data:image/"]`, an `img` named `lecture-slide`, `[data-testid*="file-thumbnail"]`, a `button` labelled "remove" |

The ChatGPT preview is what the QA4 browser test saw (December 2026): a
thumbnail of the slide above the prompt, inside the composer, with a remove
control. The rest was not checked in a browser.

**How an attachment is confirmed.** The helper looks at what the composer
shows now (outside the message box), every 0.1 seconds: matches of `preview`
that pass `isPreview` (a picture must have a size). Only matches beyond those
there before the first attempt count. An attempt succeeds when such a preview
shows within 3 seconds and stays 0.8 seconds; after that the helper watches it
3 seconds more, and if the page redraws the composer and the preview goes, the
next attempt runs.

**The attempts** (`attemptPlan`, `attachLoop`): the page's file input, the
same again after 1 second, then a paste on the message box, then a drop on it
(without a file input: the paste twice, then the drop). Before every attempt,
and again after its pause, a preview already there ends the run, so the slide
is never attached twice. When every attempt fails (at most about 18 seconds
after the box is ready) the slide goes to the clipboard and the note says
"Press Cmd+V to attach the slide".

**The prompt** (copy mode only; `textPlan`, `textLoop`, `sameText`): select
all and insertText, the same again after 1 second. Each attempt is confirmed
like an attachment (within 3 seconds, stays 0.8 seconds, watched 3 seconds
more) against the box's text with all white space removed, so the editor's
paragraphs and line breaks do not matter. A box that already shows the prompt
is left alone.

**The console.** Every step is logged in the chat tab's console, each line
starting `[Study notes helper]`: waiting, "message box ready after ... ms",
in copy mode "the message box holds N characters (an old draft); replacing
them with the prompt (M characters)" (or "putting the prompt in the empty
message box"), "prompt attempt 1 of 2: insert", "prompt in (insert), on
attempt 1", then the attempts, each attempt, "no slide preview stayed ...", and at the end
"slide attached (input), on attempt 1" (or `paste`, `drop`, another attempt)
or "no attempt showed the slide preview; the slide goes to the clipboard ...".

After editing a file, click the reload arrow on the helper's card in the
extensions page, then reload the notes tab.

## Another site

The notes pages are matched by address. To use the helper with notes on
another site, add its address pattern (for example
`https://<user>.github.io/*`) to the first `matches` list in `manifest.json`
and reload the extension.

## Known limits

- The slide arrives only when the notes page, the helper and the chat all
  run in the same browser profile.
- If you are signed out, a sign-in page that drops the address's `#sn=...`
  loses the slide (the prompt too, most likely).
- Copy mode puts the prompt in with `insertText`. If a site's editor ignores
  or rewrites it (the check compares the text exactly, white space aside),
  the note asks you to paste the prompt yourself.
- The confirmation looks for the preview through `SELECTORS`: if a site
  changes how it shows an attachment so that no `preview` selector matches,
  the helper takes a real attachment for a failure, tries again, and the
  slide can be attached more than once (remove the extra ones), with the note
  as well. Update `preview` then.

## Trust boundary

The helper accepts a hand-off (a slide, and for a long selection the prompt text) only from pages it runs on: the study notes site path (`https://rish-kun.github.io/study-notes/*`), `localhost` and `127.0.0.1` (testing), and local files (saved offline copies, only when "Allow access to file URLs" is on). Any page there could hand over text that the helper then types into the ChatGPT or Claude message box. It never presses Send, so the reader always sees the prompt first. To narrow it further, remove the `localhost`, `127.0.0.1` or `file:///*` lines from `manifest.json` and reload the extension. A site at another address needs its exact path added here.
