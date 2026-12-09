# Ask AI about a selection

Design spec for the study notes app (the published Computer Architecture parts, the skill's template app, the home page generator and the skill's docs). Status: ready to build. Research and sources: `RESEARCH.md` in this folder. Nothing in this spec has been built or run in a browser yet.

Paths are relative to a project's `web-app/` unless they start with `skill/`, `subjects/` or `docs/`. "Notes page" means one published study page (one part of a course). "Home page" means `docs/index.html`, made by `skill/scripts/site.ts`. "The site" is `https://rish-kun.github.io/study-notes/`.

## 0. The design in one page

1. **Select text, get one button.** When the reader finishes selecting text in the notes, a small button appears beside the selected line, in the right margin of the reading column: "Ask ChatGPT" (or "Ask Claude"). Where there is no margin (a phone, a narrow window, a wide table) it sits directly under the selection instead. It goes when the selection goes.
2. **One click opens a new tab with the question typed in.** The tab is the chosen assistant's new chat page with a prompt made of the reader's prompt template, where the text is from (lecture, section, slide) and the selected text. Claude waits for Enter. ChatGPT may wait or may send by itself; both are accepted.
3. **Maths goes as TeX.** A selected formula is sent as its TeX source between dollar signs, not as the scrambled glyphs a plain copy gives. Tables go as rows with bars, lists as lines with hyphens.
4. **Two settings for the whole site**, kept in one storage key that no subject owns: which assistant (ChatGPT by default) and the prompt template. Both are on a Settings panel on the home page. The assistant can also be changed in each notes page's Aa menu, which links to the home page for the prompt.
5. **A long selection is copied instead.** A link holds about 700 words. Past that the button reads "Copy prompt, open ChatGPT": the full prompt goes to the clipboard and the plain new chat page opens, ready for a paste.
6. **Keyboard.** Option A (or `a`) asks about the current selection without the button.
7. **Nothing leaves the page until the reader clicks.** The page makes no request of its own. Help says so.
8. **Small.** About 10 KB in each notes page, against 391 KB free in Part 2.

## 1. The request and the decisions already made

The user's request, in short: select text, see an option to ask an AI about it; the AI is Claude or ChatGPT, chosen in settings for the whole website, ChatGPT by default; clicking the button opens a new tab with the selected text and a simple prompt ("Explain the following") plus context such as the subject and the page or slide; the prompt is edited in the website's settings; the text is already typed in so the user only presses Enter.

Decisions the user has made, which this spec follows:

- It ships in both published parts (`subjects/comparc-a`, `subjects/comparc-b`) and in the skill (template app, home page generator, docs).
- The home page has a Settings panel with the assistant and the prompt template. The home page and every notes page share one origin, so they share `localStorage`.
- Each notes page's Aa menu shows the assistant (changing it there changes it for the site) and links to the home page to edit the prompt.
- ChatGPT sending the question by itself is acceptable. Claude only prefills.

Two house rules of the app shaped the placement (`skill/references/UI_DECISIONS.md`): nothing floats over the reading column, and "floating pills over prose" were rejected. So the button lives in the margin beside the column and is a plain small button, not a pill. The under the selection fallback is the one exception, taken only where no margin exists, and it is as short lived as the hover card that already appears over the text.

## 2. Words, files and the DOM contract

### 2.1 New files (the same in comparc-a, comparc-b and the template)

| File | Holds |
|---|---|
| `src/lib/askCore.ts` | Pure, no imports: the storage key, the two services, the standard template, the placeholder list, `validateTemplate`, `fillTemplate`, `contextBlock`, `buildAsk` (link or copy), the limits, and `serialise` written against a minimal node shape |
| `src/lib/askCore.check.ts` | Node self-check of the above (section 9.3). Added to `checks.selfChecks` in `notes.config.ts` |
| `src/lib/askPrefs.ts` | The site settings store: read, write, live update from the `storage` event |
| `src/lib/ask.ts` | The selection tracker, where the selection is from (context), placement, and the open and copy actions |
| `src/components/AskAI.tsx` | `AskAI` (the button, mounted once) and `AskAiRow` (the Aa row) |
| `src/styles/ask.css` | Every rule of the feature, classes prefixed `ask-` |

### 2.2 Existing files touched, and how much

| File | Change |
|---|---|
| `src/App.tsx` | one import, `<AskAI />` after `<LinkLayer />`, `import './styles/ask.css'` |
| `src/components/Chrome.tsx` | one import and one line, `<AskAiRow />`, in `OptionsPanel` directly before the "Keyboard shortcuts" button. No existing row changes. This is the whole Aa change, so it stays separate from the themes and slide colour work in the same menu: if that work reorders the panel, the row moves as one unit |
| `src/lib/shortcuts.ts` | action `ask`: `a` in `SINGLE`, `KeyA` in `WITH_ALT`, one `case` in `run` |
| `src/components/Help.tsx` | one row in `SHORTCUTS`, one `help-note` paragraph (section 8) |
| `projects/types.ts` | `siteHome?: string` on the project config |
| `scripts/publish.ts` | one `--qa-facts` line and one built file check (section 6.2) |
| `notes.config.ts` of each project | `siteHome: "../"` and the self-check entry |
| `skill/scripts/site.ts`, `site.check.ts` | the Settings panel and its checks (sections 6.5, 9.2), the reserved prefix |
| `skill/scripts/new-project.ts`, `intake.ts` | write `siteHome`, refuse the reserved prefix |

Not touched: `lib/store.ts`, `lib/coursePrefs.ts`, `index.html` (nothing is needed before first paint), `lib/slideSync.ts`, `SlideWindow.tsx`, the content, the parser.

### 2.3 DOM contract (what the checks and the styles rely on)

```html
<!-- through a portal into document.body; absent while there is no valid selection -->
<div class="ask-float" data-place="side|under" style="top: …px; left: …px">
  <a class="ask-btn" id="ask-btn" href="https://chatgpt.com/?q=…" target="_blank"
     rel="noopener noreferrer" data-ai="chatgpt|claude" data-mode="link|copy"
     aria-label="Ask ChatGPT about the selected text, opens a new tab"
     aria-keyshortcuts="Alt+A" title="…">Ask ChatGPT</a>
</div>
```

```html
<!-- in the Aa panel -->
<div class="opt-row ask-row">
  <span class="opt-label" id="opt-ask">Ask AI</span>
  <div class="seg" role="group" aria-labelledby="opt-ask">
    <button type="button" aria-pressed="true">ChatGPT</button>
    <button type="button" aria-pressed="false">Claude</button>
  </div>
</div>
<a class="ask-edit" href="../#settings" target="_blank" rel="noopener">Edit the prompt</a>
```

Debug flag, in the style of `?keys=debug` and `?motion=debug`: with `ask=debug` in the query or the hash, Ask opens nothing. It writes the result to `<html>`: `data-ask-url`, `data-ask-prompt`, `data-ask-mode` (`link` or `copy`) and `data-ask-via` (`button` or `key`). The browser checks read these, so only two checks ever open a real chat.

## 3. The Ask button

### 3.1 When it appears

The tracker listens to `selectionchange`, `pointerdown` and `pointerup` on `document`.

- **Mouse or pen:** never while a button is held. On `pointerup`, on the next animation frame, the selection is looked at once.
- **Keyboard** (Shift with arrows, Cmd A, caret browsing): 250 ms after the last `selectionchange`.
- **Touch:** 500 ms after the last `selectionchange`, so the system's handles have settled.

A selection is valid when all of these hold:

1. It is not collapsed and has a range.
2. Its anchor and its focus are both inside `#main` (the Notes, Practice and Revise views). A selection that starts in the notes and ends in the contents, the top bar or the side panel is not valid.
3. Neither end is inside `input, textarea, select, [contenteditable]:not([contenteditable="false"])`, a simulator body (`.tryit-body`), a `dialog` or a hover card (`.xcard`).
4. No dialog is open (`dialog[open]`).
5. Its serialised text (section 4.4) has at least 2 characters that are not white space. A stray space or a single bracket shows nothing.
6. Its raw text (`Selection.toString()`) is at most 60,000 characters. Above that (Cmd A on the page) nothing is shown and nothing is serialised.

It applies in: the notes text, callouts, tables, code, figure captions and "Reading the diagram" notes, question and solution text, Practice and Revise. It does not apply in: the contents, the top bar, the side panel (slides are pictures; pinned diagram captions are labels), Search, Help, the large figure and slide views (they are modal dialogs, drawn above the page), the separate slides window (`?deck=1` never mounts the tracker), and print.

### 3.2 Where it sits

Measured when it is shown and again on window resize, a text size change, a side panel change and a view change. It is `position: absolute` in page coordinates, so it scrolls with the text and needs no scroll listener.

Inputs: `L`, the box of the last line of the selection (a copy of the range collapsed to its end, first client rect; if that is empty, the last client rect of the range with a width); `B`, the box of `L`'s top level block (`closest('.flow > *')`, else `#main`); `W` and `H`, the button's width and height; `limit`, the left edge of the side panel (`.side`) minus 8 when it is open, else the right edge of `#main` minus 8.

1. **Side** (`data-place="side"`), when `B.right + 12 + W <= limit`: left is `B.right + 12`, and the button is centred on `L` vertically. It is beside the column, level with the line the selection ends on, and covers no text.
2. **Under** (`data-place="under"`), otherwise: top is `L.bottom + 8`; left is `L.right - W / 2`, kept between the left edge of `#main` plus 8 and `limit - W`. If that would put its bottom within 8px of the window's bottom, it goes above the first line of the selection instead (`top = first line top - H - 8`).
3. **Coarse pointers** (`matchMedia('(pointer: coarse)')`): always Under, 28px below `L` instead of 8 (clear of the selection handles), never above (the system's own Copy and Look Up callout is there).

```
 side (margin has room)                      under (no margin)

 … the carry out of the top bit and the      | cells of a wide table … | selected |
 carry into it differ, so [overflow has]     |-------------------------|----------|
 [happened and the result is wrong.]  [Ask ChatGPT]            [Ask ChatGPT]
 The next paragraph …                        | next row …              |          |
```

At 1440 wide with the panel closed the prose column has about 260px of margin, so prose always gets Side. A selection inside a full width card usually gets Under.

### 3.3 What it looks like and says

- A plain button in the app's control style: height `--ctl-h-sm` (28px; 36px on coarse pointers), padding `0 10px`, radius `--r-sm`, background `--surface`, 1px `--border`, `--shadow-sm`, font `--font-ui` at `--t-small`, weight 600, colour `--accent`. Hover and keyboard focus: border `--accent`, background `--accent-soft`, the app's usual focus ring. `z-index: var(--z-float)`, so it passes under the top bar. No icon.
- Label: `Ask ChatGPT` or `Ask Claude`. In copy mode (section 5.2): `Copy prompt, open ChatGPT` or `Copy prompt, open Claude`.
- Title: `Ask ChatGPT about the selected text (⌥A). Opens a new tab.` (the shortcut through `altKey('A')`). In copy mode: `This selection is too long for a link. The prompt is copied and ChatGPT opens: paste it there.`
- Motion: opacity 0 to 1 over `--dur-1` (120ms) when it appears; no movement; nothing when it goes. Under reduced motion it appears at once. `?motion=debug` lists it as `ask-in`.
- `@media print { .ask-float { display: none } }`.

### 3.4 When it goes

- The selection collapses or stops being valid (a click elsewhere, a new selection replaces it at its new place).
- Escape hides it and leaves the selection alone. It returns with the next selection.
- The view changes (Notes, Practice, Revise) or a dialog opens.
- It does not time out, and a click on it does not remove it: when the reader comes back to the tab, the selection and the button are as they left them.

`pointerdown` on the button calls `preventDefault()`, so pressing it does not collapse the selection.

### 3.5 Keyboard

- **Option A** (single key `a`; `WITH_ALT.KeyA`, `SINGLE.a`): ask about the current selection, button or no button. Free in both apps: the template adds only `h`, and Option Shift A stays with the pin board. The usual guards apply (not while typing, not with a dialog open, not in a simulator control).
- With no valid selection: top bar message "Select some text in the notes first".
- With a raw selection over 60,000 characters or a serialised one over 20,000: "That selection is too long to ask about. Select a smaller part".
- Enter on the focused button follows the link, as for any link.

### 3.6 Screen readers

- The button is a real link. Its accessible name starts with the visible label: "Ask ChatGPT about the selected text, opens a new tab". `aria-keyshortcuts="Alt+A"`.
- Nothing is announced when it appears and focus never moves to it by itself (the same rule as section pins: a thing that follows the reader stays quiet). The Help sheet lists the shortcut, which is the keyboard and screen reader route.
- Top bar messages go through the existing polite live region (`toast()`).

## 4. The prompt

### 4.1 The standard template

```text
Explain the following part of my {subject} notes. Start from the basics and go step by step.

{context}

Selected text:
"""
{selection}
"""
```

The three quote marks on their own lines fence the selection, so the assistant can tell the quoted notes from the instruction even when the selection has several paragraphs. They are part of the template, so the reader can change them.

A filled example (Part 1, a paragraph with a formula):

```text
Explain the following part of my Computer Architecture notes. Start from the basics and go step by step.

Where it is from:
- Part 1: Lectures 1 to 20
- Lectures 7 and 8: Arithmetic for Computers
- Section: Signed numbers > Overflow
- Slide 17 of 51: Detecting overflow

Selected text:
"""
Overflow happens when the carry into the sign bit differs from the carry out of it: $V = C_{n-1} \oplus C_n$.
"""
```

### 4.2 Placeholders

Each is replaced wherever it appears. A value that is not known is the empty string.

| Placeholder | Value | From |
|---|---|---|
| `{selection}` | the serialised selection (4.4). Required | the range |
| `{subject}` | "Computer Architecture" | `project.ui.subject`, else `COURSE.name`, else `project.docTitle` |
| `{part}` | "Part 1: Lectures 1 to 20"; empty when the course is one page | `COURSE.parts[COURSE.index]`: `label + ': ' + title` |
| `{page}` | "Computer Architecture Notes: Lectures 1 to 20" | `project.pageTitle` |
| `{lecture}` | "Lectures 7 and 8: Arithmetic for Computers" | the lecture of the chapter the selection starts in: `label + ': ' + title` from `LECTURES` |
| `{section}` | "Signed numbers > Overflow > Question 13" | the heading path, 4.3 |
| `{slide}` | "Slide 17 of 51: Detecting overflow", "Slides 17 and 18 of 51", or empty | the slides mapped to the block, 4.3 |
| `{context}` | the block below | built from the four values above |

`{context}` is "Where it is from:" followed by one line for each of these that is not empty, in this order: `- {part}`, `- {lecture}`, `- Section: {section}`, `- {slide}`. With none of them known it is empty. It exists so that a missing value never leaves a broken sentence in the prompt, and it is what the standard template uses.

Filling is one pass over the template with one regular expression (`/\{(selection|context|subject|part|lecture|section|slide|page)\}/g`), so text that was inserted is never scanned again: a selection that contains the characters `{subject}` stays as it is. Any other braces (TeX in a custom template, an unknown name) are left as written. After filling: spaces before a line end are removed, three or more line breaks become two, and the whole prompt is trimmed.

### 4.3 Where the selection is from

Everything is computed from the start of the selection (if it runs across two sections, the first one wins). No live state is used: not the slide in the panel, not the active heading of the scrollspy. The same selection always gives the same prompt.

1. **Origin block.** In Notes: `top`, the top level block that holds the start (`closest('.flow > *')`). Its id, or the id of the nearest earlier sibling that has one, or the section heading's id, is `originId`. In Practice: the question card (`closest('.qa')`, id `practice-<key>`), then `DOC.questions` by `key` gives `originId = block.bid || secId`. In Revise: the item (`closest('.rv-item')`), `originId` is the `href` of its "Show in notes" link. In Practice and Revise, `top` is then `document.getElementById(originId)` (the Notes article stays in the page while another view shows).
2. **Section and chapter.** `secId` is the `aria-labelledby` of `top.closest('section.sec')`, else of `top.closest('section.chapter')`. `chapter = CHAPTER_BY_ID[secId]`.
3. **`{lecture}`.** `LECTURES.find((l) => l.id === chapter.lecture)`.
4. **`{section}`.** Joined with " > ": the chapter title, unless it equals the lecture's title (the same rule `App.tsx` uses to print it once); the section title when `secId` is a section; the nearest `h4.heading` before `top` inside the same section, when there is one (its text through the serialiser, so maths in a heading stays TeX); then "Question N" when the start is inside a question card (from `DOC.questions`, or the block's `n` in Notes), or "Figure N" when it is inside a figure group (the text of its `.fig-n`).
5. **`{slide}`.** `runOfBlock(originId)` from `lib/slides.ts`. With an empty set (a notes only passage) the value is empty: the dimmed fallback slide of the panel is not what the passage is about. With one slide: "Slide n of count", and ": title" when `SLIDES[key].title` is not just "Slide n". With more: "Slides 17 and 18 of 51", or "Slides 17, 18 and 19 of 51"; at most three numbers, then "and more"; no titles. Notes page keys of source documents (`sourceOfKey`) are skipped.
6. A selection in the page head (title, part line) has no section: the context holds the part only.

### 4.4 Serialising the selection

`Selection.toString()` is not used for the prompt: on a KaTeX formula it returns the hidden MathML text and the visible glyphs one after the other. Instead:

1. **Widen the range to whole formulas.** If either end is inside a `.katex` element, that end moves outside the formula's wrapper (`.math-inline`, `.math-inline-display` or `.math-block`). A half selected formula is sent whole (this is what KaTeX's own copy-tex extension does).
2. `range.cloneContents()`, then walk the fragment in order and write text by these rules:

| In the fragment | Written as |
|---|---|
| `.katex` inside `.math-inline` | `$` + TeX + `$`, the TeX from `annotation[encoding="application/x-tex"]` |
| `.math-block`, `.math-inline-display`, `.katex-display` | on its own lines: `$$`, the TeX, `$$` |
| `code` in a line | the text between backquotes |
| `pre.code-block` | a fenced block, with `data-lang` after the opening fence |
| `p`, heading, `figcaption`, callout label, step name | its text, then a blank line |
| `li` | `- ` and its text; in an `ol`, the number (`start` and position) and a full stop; nested lists indented two spaces |
| table | each row as `| cell | cell |`; after a header row a line `| --- | --- |`. A partly selected table gives only the rows and cells in the fragment |
| `br` | a line break |
| `strong`, `em`, links, key terms | their text only |
| `.cloze.is-hidden` (a hidden answer in Revise) | `____`: the prompt holds what the reader can see |
| `button`, `.sr-only`, `[aria-hidden="true"]` outside a formula, `img`, `svg`, `script`, `style` | nothing ("Show solution", "Open large", the copy link button and the grade buttons never reach the prompt) |

3. **White space.** No-break spaces become spaces; runs of spaces and tabs become one space; each line is trimmed; three or more line breaks become two; the result is trimmed. Text inside a code block keeps its own spacing.

`serialise` reads only `nodeType`, `nodeName`, `childNodes`, `textContent`, `getAttribute` and `classList.contains`, so `askCore.check.ts` can feed it plain objects without a browser.

### 4.5 Limits

| Name | Value | What happens past it |
|---|---|---|
| `URL_MAX` | 6,000 characters for the whole link after encoding | copy mode (5.2) |
| `SELECTION_MAX` | 20,000 characters of serialised selection | no button; Option A says the selection is too long |
| `RAW_MAX` | 60,000 characters of `Selection.toString()` | the same, and nothing is serialised |
| `TEMPLATE_MAX` | 1,200 characters of template | the home page refuses to save it |

Why 6,000: it is under the request line limits of common servers (8 KB), under the 16 KB the CDN in front of both sites documents, under the roughly 14,000 characters at which Claude cuts `q`, and inside the 2,000 to 8,000 range that tools which build such links treat as safe (RESEARCH.md 1.3). Encoding makes prose about 1.25 times longer and TeX about 1.6 times, so a link holds roughly 4,500 characters of prose with the prompt and context: about 700 words. The four values are constants in `askCore.ts`; the first browser run (check 141) confirms `URL_MAX` on both services and it is lowered there if either refuses it.

## 5. Opening the assistant

### 5.1 The link and the key

| Service | Link | New chat page (copy mode) |
|---|---|---|
| ChatGPT | `https://chatgpt.com/?q=` + `encodeURIComponent(prompt)` | `https://chatgpt.com/` |
| Claude | `https://claude.ai/new?q=` + `encodeURIComponent(prompt)` | `https://claude.ai/new` |

No `model`, `hints` or `temporary-chat` parameter: the reader's own default model and mode apply.

- **The button is a real link** (`target="_blank"`, `rel="noopener noreferrer"`), with its `href` computed when the button is shown, synchronously. A click on a real link is never treated as a pop-up, middle click and "copy link address" work, and the new tab gets no handle on the notes page and no referrer. This is `window.open` with `noopener` in its most dependable form.
- **Option A** calls `window.open(url, '_blank', 'noopener,noreferrer')` inside the key handler. With `noopener` the call returns `null` whether or not the tab opened (MDN), so the page watches itself instead: if within 1,000 ms it has neither lost focus (`blur`) nor become hidden (`visibilitychange`), the tab is taken as blocked. The top bar says "The new tab did not open. Press Enter to use the Ask button" for 4 seconds and focus moves to the button, where Enter is an ordinary link activation.

What the reader then sees, from the research: Claude shows the prompt in its box and waits (signed out, it asks for sign in first and keeps the prompt). ChatGPT shows the prompt and either waits for Enter or sends it at once; reports differ and both are accepted. The page shows no message after a successful open: the reader is looking at the other tab.

### 5.2 Link mode and copy mode

`buildAsk(ai, template, ctx, selection)` returns `{ mode, url, prompt }`:

- **Link mode** when the full link is at most `URL_MAX` characters.
- **Copy mode** otherwise. The button's `href` is the plain new chat page, its label and title say that the prompt is copied (3.3), so the reader knows what will happen before clicking. On click (or Option A): the prompt is copied with `navigator.clipboard.writeText` in a secure context, else with the hidden `textarea` and `document.execCommand('copy')` that `copyLink` in `lib/nav.ts` already uses (the selection is put back afterwards); the tab opens. When the reader returns to the notes tab (`visibilitychange` to visible, or at once if the tab never left) the top bar says "Prompt copied. Paste it into ChatGPT" for 4 seconds.
- **Copying is not possible** (no clipboard API and `execCommand` returns false, known synchronously): the link is used after all, with the selection cut at the last white space that fits `URL_MAX` and the line `[The selection is cut here to fit the link.]` added after it. If the asynchronous copy is refused later: "Could not copy the prompt. Select less text and ask again" on return.

The selection is never cut silently, and never cut while a copy is possible: with ChatGPT a cut prompt could be sent before the reader has replaced it.

### 5.3 Signed out, and phones

- Signed out of Claude: sign in, then the prompt is there (third party report; check 141 confirms). Signed out of ChatGPT: the chat works without an account.
- Phones: the link opens in the browser, or the system hands it to the installed app. Whether each app keeps `q` is not documented; check 144 records it. Nothing in the design depends on it: at worst the reader lands on a new chat and the copy mode wording tells them what to do for a long selection.

## 6. Settings

### 6.1 One key for the site

```
localStorage['study-notes:site-prefs'] = {"v":1,"sections":{"ask":{"ai":"claude","prompt":"…"}}}
```

- The same blob shape as the course preferences (`lib/courseCore.ts`: `parseBlob`, `readSection`, `writeSection` are reused), with one section, `ask`. Other site wide settings can join later as their own sections.
- `ai` is `"chatgpt"` or `"claude"`; anything else reads as `"chatgpt"`. `prompt` is the template; absent means the standard one, so a later change of the standard template reaches everyone who never edited it. "Reset" removes the field. A stored template that does not pass `validateTemplate` is ignored (the standard one is used) and left in storage for the home page to show and correct.
- Every write is read, merge, write, as in `coursePrefs.ts`: another tab may have changed the other field.
- **It cannot collide with a subject.** `site.ts` and `publish.ts` read a subject's storage prefix as a quoted word followed by one of `:v1 :scroll :sol :pins :panel :figdark :study :slidelink :scroll-lec -slides`. `:site-prefs` is none of them, so the key is not seen as a prefix (the course key `comparc:course-prefs` already relies on the same fact), and every notes page that contains the key still reports exactly its own prefix. To close the other direction, `study-notes` becomes a reserved storage prefix: `site.ts add`, `intake.ts plan` and `new-project.ts` refuse a project whose `storagePrefix` is `study-notes`.

### 6.2 In the notes page

- `askPrefs` is a store created at load from the key: `{ ai, prompt }`. It listens to the `storage` event for the key (and for a cleared storage), so a change made on the home page or in the other part's tab applies to the next Ask without a reload; the button's label and link are rebuilt when the store changes.
- **Opened before any setting exists:** the page uses ChatGPT and the standard template from its own code and writes nothing. The key first appears when the reader changes something.
- **Storage blocked:** the choice made in Aa lasts until the page is closed.
- `publish.ts`: the built file must contain `study-notes:site-prefs` and no other string that starts with `study-notes:` inside quotes. `--qa-facts` prints one line: the site key (to clear with the project's own keys, and to put back afterwards since it belongs to every subject), the home link or "none", and five passages for the checks: `<askslide>` (prose with one mapped slide), `<asktwo>` (two slides, or none), `<asknotes>` (notes only), `<askmath>` (inline and display maths), `<asktable>` (a table).

### 6.3 The Aa row

Directly above "Keyboard shortcuts", after the switches:

```
 Ask AI                    [ ChatGPT | Claude ]
 Edit the prompt
```

- The row uses the existing `opt-row`, `opt-label` and `seg` classes, like "Diagram style". Pressing a button sets `ai` for the site at once.
- "Edit the prompt" (`a.ask-edit`, a quiet text link in `--t-small`, muted, accent on hover) opens `siteHome + '#settings'` in a new tab, so the reading tab and the selection stay as they are. It is shown only when the page is served over http or https and the project config has `siteHome` (for a page on the site: `"../"`). `new-project.ts` writes `siteHome: "../"` when it creates a project inside a site repo.
- Otherwise (a saved offline copy, or a project that is on no site) the link is replaced by one muted line: "This copy uses the standard prompt."

### 6.4 Offline copies

A page opened from a file does not share storage with the site. It reads and writes the same key in whatever storage the browser gives that file: the assistant chosen in Aa is remembered there, and the prompt is the standard template, because the only editor is on the home page. Two parts saved in one folder share the choice wherever the browser shares storage between files in a folder, as they already do for the course preferences.

### 6.5 The home page Settings panel

A section after "Reading offline" (and before "Make notes for your own course" when the manifest has a `skillUrl`), in the page's existing style: the heading like `.how h2`, the body in a box like `.card` (paper background, 1px rule, 8px radius, padding 20px 24px), controls 32px high with 6px radius like `.open`. No new colours. The `Open notes` buttons stay the only filled buttons on the page: every control here is outlined.

```
 Settings

 +------------------------------------------------------------------+
 | Ask AI about a selection                                         |
 | Select text in the notes and an Ask button appears beside it.    |
 | It opens ChatGPT or Claude in a new tab with the prompt below,   |
 | your selection and where it is from. Nothing is sent until you   |
 | click.                                                           |
 |                                                                  |
 | Ask with    ( ) ChatGPT   ( ) Claude                             |
 |                                                                  |
 | Prompt                                                           |
 | +--------------------------------------------------------------+ |
 | | Explain the following part of my {subject} notes. Start …    | |
 | | {context} …                                                  | |
 | +--------------------------------------------------------------+ |
 | Write {selection} where the selected text should go. You can     |
 | also use {context}, {subject}, {part}, {lecture}, {section},     |
 | {slide} and {page}.                                              |
 | [ Reset to the standard prompt ]        Saved in this browser.   |
 |                                                                  |
 | Preview                                                          |
 | +--------------------------------------------------------------+ |
 | | Explain the following part of my Computer Architecture …     | |
 | +--------------------------------------------------------------+ |
 | With a sample selection. In the notes the real lecture, section  |
 | and slide are filled in.              [ Try it in ChatGPT ]      |
 |                                                                  |
 | Saved in this browser for every subject on this site. A saved    |
 | offline copy keeps its own choice and uses the standard prompt.  |
 +------------------------------------------------------------------+
```

Markup and behaviour:

- `<section class="settings" id="settings" hidden>`; the script removes `hidden`, so without JavaScript the page is as today.
- **Its own script element.** The home page already ends with one inline `<script>` (Save for offline as a zip), and `site.check.ts` requires that first script to hold no `http` address and no `//` outside comment lines. The Settings code therefore goes in a second element after it, `<script id="settings-script">`, and the check is extended to know it (9.2). The page still makes no request of its own.
- "Ask with": a `fieldset` with a `legend` and two radio inputs named `ask-ai`. Changing it saves at once.
- "Prompt": a `label` and a `textarea` (7 rows, `--sans` at .9rem, `spellcheck` on, resizable vertically). It shows the stored template, or the standard one.
- **Validation**, on every input, with `validateTemplate`: it must not be empty; it must contain `{selection}`; it must be at most 1,200 characters. A valid template is saved 400 ms after the last keystroke and the status line (`role="status"`, polite) reads "Saved in this browser." An invalid one is not saved (the last valid one stays in storage), the textarea gets `aria-invalid="true"` and a rule in the warning colour of the notes app, and the status reads one of: "Not saved: the prompt is empty.", "Not saved: the prompt needs {selection}, the place where your selected text goes.", "Not saved: keep the prompt under 1,200 characters so the selection still fits in the link." A name in braces that is not a placeholder is allowed and adds a neutral line: "{name} is not a placeholder, so it will be sent as written."
- "Reset to the standard prompt": puts the standard template in the textarea and removes `prompt` from storage. Disabled while the textarea already equals the standard template.
- **Preview:** a `pre` (wrapping, `--sans`) with `fillTemplate` applied to the textarea's current text, valid or not, and a fixed sample: subject, the title of the first course on the page (else "Physics"); part, empty; lecture "Lecture 3: Example lecture"; section "Example section > Example heading"; slide "Slide 12 of 40: Example slide"; selection "The text you select in the notes goes here."
- "Try it in ChatGPT" (the name follows the choice): a link styled as an outlined button that opens the preview prompt in the chosen assistant, in a new tab, with `rel="noopener noreferrer"`. Its `href` is set from a variable in the script; the markup itself holds no address. Disabled while the template is invalid.
- **What the script may contain**, so the "no external request" check stays strict: the two addresses of 5.1 as plain strings and nothing else that starts with `http` or holds `//` outside a comment line; no `href=` or `src=` directly before a quoted address; and nowhere the letters `url(` in any case (the check's pattern for CSS `url(` is case blind, so a function named `buildUrl(` or a `new URL(` would trip it: name the function `linkFor`).
- The panel listens to the `storage` event too, so a choice made in a notes page's Aa menu shows here without a reload.
- Storage blocked: the controls work for the visit and the status reads "This browser does not let the page save settings."
- `renderIndex` stays a pure function of the manifest: no date, no random id. The panel's text holds no em or en dash.
- The home page cannot import the app's module, so its script carries its own copy of the key, the standard template, the limits, `validateTemplate`, `fillTemplate` and the two addresses. `site.check.ts` proves the copies equal (9.2).

"Reading offline" keeps its text; its last sentence ("Your place, grades and pins are saved in this browser only, separately for each subject.") stays true, and the panel's last line covers the two settings that are not per subject.

## 7. What the reader is told (every string)

| Where | Text |
|---|---|
| Button | Ask ChatGPT / Ask Claude / Copy prompt, open ChatGPT / Copy prompt, open Claude |
| Top bar, no selection | Select some text in the notes first |
| Top bar, too long | That selection is too long to ask about. Select a smaller part |
| Top bar, after a copy | Prompt copied. Paste it into ChatGPT (or Claude) |
| Top bar, copy refused | Could not copy the prompt. Select less text and ask again |
| Top bar, key and no new tab | The new tab did not open. Press Enter to use the Ask button |
| Aa | Ask AI; ChatGPT; Claude; Edit the prompt; This copy uses the standard prompt. |
| Help, Reading table | Ask ChatGPT or Claude about the selected text (Option A, `a`) |
| Help, note | section 8 |

## 8. Privacy and Help

Help gets one row in the Reading table, `[[altKey('A')], ['a'], 'Ask ChatGPT or Claude about the selected text']`, and one more `help-note` paragraph after the existing two:

> Ask opens ChatGPT or Claude in a new tab with the text you selected, your prompt and where the text is from (subject, lecture, section and slide). Nothing leaves this page until you click Ask or press ⌥A. Aa chooses which of the two.

(The key is written through `altKey('A')`, so it reads Alt+A off a Mac.)

The facts behind it: the page makes no request when text is selected or when the button appears; the prompt exists only in the link's address until the reader follows it; the link carries no referrer and gives the new tab no handle on the notes; the settings stay in this browser. The home page panel says the same in its first paragraph.

## 9. Checks

### 9.1 Browser acceptance checks to add to `skill/references/UI_ACCEPTANCE.md`

They follow the template's last check (120), as a new group "Ask AI about a selection". If the themes and slide colour work adds checks first, these are renumbered after its last one. Run with `ask=debug` unless a check says "real". Start from cleared storage for the project's prefix and with `study-notes:site-prefs` removed, and put that key back to the user's value at the end: it belongs to the whole site. Extension limits known in advance: a plain `a` may not reach the page (Option A does); `localStorage` and the clipboard cannot be read by the evaluator (verify through the controls, a reload, or a paste into the Search field); reduced motion, print preview and pop-up blocking cannot be switched.

121. **Nothing without a selection.** After load there is no `.ask-float` in the page; clicking and scrolling add none. In the separate slides window (`?deck=1`) selecting any text adds none.
122. **Side placement.** At 1440 wide, panel closed, drag over one sentence of `<askslide>` and release: within 200ms `.ask-float[data-place="side"]` exists; its left edge is the paragraph's right edge plus 12 (within 2); its vertical centre is the centre of the last selected line (within 4); its rect intersects no text block, no card and not `.side`. The link reads "Ask ChatGPT", has `target="_blank"`, `rel` with `noopener` and `noreferrer`, and an `href` that starts with `https://chatgpt.com/?q=`.
123. **Only when finished.** While the mouse button is held during the drag there is no `.ask-float`. A double click on a word shows it; a click on empty text removes it within a frame; Escape removes it and the selection is still highlighted; a new selection brings it back at the new line.
124. **Under placement.** At 1280 with Slides on, select two cells of `<asktable>`: `data-place="under"`, top is the last selected line's bottom plus 8 (within 2), the button lies inside `#main`, left of the panel, and does not intersect the selection's own rects. With the selection on the last visible line of the window it sits above the selection instead.
125. **Only in the notes.** Selecting text in the contents, the top bar crumb, a pinned diagram's caption, the Search field and its results, the Help sheet and a simulator's input shows no button. A drag that starts in the notes and ends in the contents shows none.
126. **Length floor.** Selecting one character, or only the space between two words, shows nothing; two letters show the button.
127. **It stays with the text.** With the button showing, scroll 300px: its offset from the selected line is unchanged (within 2). Change the text size, open the side panel, resize the window: it is at the place 3.2 gives for the new layout. Switch to Practice: it is gone.
128. **The prompt.** Select the first sentence of `<askslide>` and click: `data-ask-mode="link"`, `data-ask-via="button"`, and `data-ask-prompt` equals, character for character, the standard template filled with the subject, the part line, the lecture line, the section path and the slide line that `--qa-facts` prints for that passage, and the sentence between the two lines of three quote marks. `data-ask-url` is `https://chatgpt.com/?q=` plus `encodeURIComponent` of that prompt.
129. **Maths as TeX.** Select all of `<askmath>`: each inline formula appears once as `$…$` and each display formula as `$$` lines, equal to the `annotation` text of that formula; no formula's letters appear twice. Start a selection in the middle of a formula: the whole formula is in the prompt.
130. **Structure.** Two full rows of `<asktable>` give two lines that start and end with a bar; a bulleted list gives lines that start with a hyphen; a code block gives a fenced block; no prompt contains "Show solution", "Open large" or "Copy link".
131. **Slides.** `<asknotes>`: the prompt has no slide line. `<asktwo>`: "Slides m and n of count". `<askslide>`: "Slide n of count" with the slide's title.
132. **Practice and Revise.** In Practice, select part of a question: the section path ends with "Question N" and names the section the question comes from, and the slide is the one mapped to the question in the notes. In Revise with "Hide answers" on, select a recap line with a blank: the blank reads `____`, and the section is the recap's own.
133. **Figures.** Select words of a figure's caption, then of its "Reading the diagram" note: the path ends with "Figure N" both times and the caption line reads "Figure N" and the caption.
134. **Copy mode.** Select from a heading to four screens below it: the link reads "Copy prompt, open ChatGPT", `data-mode="copy"`, `href` is exactly `https://chatgpt.com/`. Click: `data-ask-mode="copy"`, `data-ask-prompt` holds the whole selection. Without the debug flag, after returning to the tab the top bar reads "Prompt copied. Paste it into ChatGPT" for about 4 seconds, and a paste into the Search field shows the start of the prompt.
135. **The limit.** For ten selections of growing length, every `data-ask-url` in link mode is at most 6,000 characters, and the first selection past that is in copy mode. Cmd A in the notes shows no button, and Option A says "That selection is too long to ask about. Select a smaller part".
136. **The Aa row.** Aa shows "Ask AI" with ChatGPT pressed, directly above "Keyboard shortcuts"; every other row is where it was. Press Claude: the showing button reads "Ask Claude" and its `href` starts with `https://claude.ai/new?q=`. Reload: still Claude. Open the other part of the course: Claude. Open the home page: Claude is selected there.
137. **The link to the prompt.** Served over http with `siteHome` in the config: "Edit the prompt" is under the row, its `href` resolves to the home page with `#settings`, `target="_blank"`. On a build without `siteHome`: no link, and the line "This copy uses the standard prompt." (A page opened from a file cannot be opened through the extension: covered by the node check of the rule.)
138. **Live across tabs.** With a notes tab open and a sentence selected, change the prompt on the home page in a second tab to one that starts "Summarise"; back in the notes tab, with no reload, click Ask: `data-ask-prompt` starts with "Summarise".
139. **Keyboard.** With a selection, Option A sets `data-ask-via="key"` and the same URL the button has. With none: "Select some text in the notes first". With the Search dialog open or the caret in a simulator input, Option A does nothing. The Help sheet lists the row in Reading and holds the privacy paragraph of section 8, word for word. Plain `a`: extension limit, trace with `?keys=debug`.
140. **Names and focus.** The link's accessible name is "Ask ChatGPT about the selected text, opens a new tab". Appearing moves no focus and writes nothing to a live region. Tab reaches the link; Enter on it follows it.
141. **Real, ChatGPT, once, with the user's permission** (it creates a chat in the signed in account). Select a harmless sentence and click: a new tab opens on `chatgpt.com`; the notes tab has not navigated and still shows the selection and the button; the composer or the first message holds the whole prompt with its line breaks. Record whether it was sent by itself or waited. Then build a selection that gives a link of 5,900 to 6,000 characters and open it: the page loads and the prompt is complete (if not, lower `URL_MAX` and repeat).
142. **Real, Claude, once, with the user's permission.** The same: the tab opens on `claude.ai/new`, the prompt is in the box complete with line breaks and is not sent. The long link of 141 loads and is complete.
143. **Themes.** In Light, Paper, Dark and Night the label has a contrast of at least 4.5 to 1 on the button's background, the border is visible against the page, and the focus ring shows.
144. **Phone** (a phone, or the extension's device mode if it has one; else not checked). Long press and drag in the notes: after the handles rest, the button is under the selection, at least 28px below the last line, 36px high, clear of the system's callout. Tapping it opens the assistant's site or app; record whether the prompt arrived.
145. **Motion and print.** `?motion=debug` lists `ask-in` at about 120ms. The stylesheet hides `.ask-float` under `@media print` (rule present; preview is an extension limit).
146. **Cost.** Selecting, scrolling and clearing ten times produces no request in the network panel and no task over 50ms (extension limit when no observer is available). The published file is at most 16 KB larger than the same content built without the feature, and `publish.ts` prints it under the project's size limit.
147. **Home page.** The Settings panel is after "Reading offline". From cleared storage: ChatGPT is chosen, the textarea holds the standard template, Reset is disabled, the preview shows the filled sample. Delete `{selection}`: the status reads "Not saved: the prompt needs {selection}, the place where your selected text goes.", the textarea is marked invalid, "Try it" is disabled, and a reload shows the last valid template. Type a valid one: "Saved in this browser." and a reload keeps it. Reset: the standard template returns and Reset is disabled again.
148. **Home page, the rest.** Choosing Claude changes the button to "Try it in Claude" and its `href` to `https://claude.ai/new?q=` plus the encoded preview. With a notes page open in another tab, its Aa row follows the choice without a reload. In light and dark the panel matches the cards (same background, rule and radius). At 390px wide nothing overflows sideways. The network panel shows no request other than the page.

### 9.2 `skill/scripts/site.check.ts`

One new block, "the home page Settings panel":

1. `renderIndex(m)` contains `id="settings"`, two radios named `ask-ai`, the textarea, the preview and the standard template's text.
2. **The "no external request" check is extended, not loosened.** Today it takes the first `<script>` (the zip code), requires it to hold no `http` and no `//` outside comment lines, and tests the rest of the page for `href=` or `src=` before a quoted `http`, `@import` and `url(`. New form: the zip script is tested as today; the script with `id="settings-script"` is tested the same way after the two exact address strings of 5.1 are removed from it; the page with both scripts removed is tested with the existing pattern. The page has no em or en dash, and two calls of `renderIndex` give the same string.
3. `storagePrefixes(renderIndex(m))` is empty, and `storagePrefixes` of a page that holds both `'chemnotes:v1'` and `'study-notes:site-prefs'` is exactly `chemnotes`.
4. `addSubject` refuses a page whose storage prefix is `study-notes` with a message that names the reserved word.
5. **The copies are equal.** The check imports `skill/template/web-app/src/lib/askCore.ts`, extracts the script with `id="settings-script"`, runs it in `node:vm` with stub `document` and `localStorage` objects, and compares on six cases (the standard template; a custom one; one without `{selection}`; one over 1,200 characters; a selection that contains `{subject}`; an empty context): the storage key, the standard template, `TEMPLATE_MAX`, the two addresses, and the outputs of `validateTemplate` and `fillTemplate`.
6. With the stub storage holding `{"v":1,"sections":{"ask":{"ai":"claude"}}}` the script selects Claude; after a simulated change to ChatGPT the stored blob still has `v`, `sections` and any other section it held.

### 9.3 `src/lib/askCore.check.ts` (node, in `checks.selfChecks`)

`fillTemplate` is one pass (inserted text is not expanded again) and tidies blank lines; `contextBlock` leaves out empty values and is empty when all are; `validateTemplate` gives the three refusals and accepts unknown braces; `buildAsk` returns link mode at 6,000 characters and copy mode at 6,001, with the plain address in copy mode; the cut fallback ends at white space and adds its line; slide wording for one, two, three and five slides; `serialise` on plain object trees for a paragraph with inline maths, a display block, a list, a table with a header, a code block, a hidden cloze and a button; the blob read ignores an unknown `ai` and an invalid stored template; the link shown rule (`siteHome` and protocol) for http, https and file.

## 10. Size

`docs/comparc-b/index.html` is 17,424,895 bytes (16.62 MB). Its limit, `maxHtmlMB: 17`, is 17,825,792 bytes, so 400,897 bytes (391 KB) are free. Part 1 has 2.1 MB free.

| Piece | Minified, as it lands in the single file |
|---|---|
| `askCore.ts` (constants, template, URL, serialiser) | about 2.6 KB |
| `ask.ts` (tracker, context, placement, open, copy) | about 3.4 KB |
| `askPrefs.ts` | about 0.5 KB |
| `AskAI.tsx` (button and Aa row) | about 1.5 KB |
| edits in shortcuts, Help, Chrome, App, and the strings | about 0.9 KB |
| `ask.css` | about 1.1 KB |
| **Total** | **about 10 KB; budget 16 KB** |

That is under 3 percent of what Part 2 has free and 0.06 percent of the page. No new dependency, no image, no font. The themes work will add its own bytes to the same page; the two together must still pass the size line of `publish.ts`, which is checked at step B below. The home page grows from 13.5 KB to about 20 KB.

## 11. Work breakdown

Each step ends with its checks green before the next starts. Nobody commits or pushes unless the user asks.

**A. comparc-a (first).**
1. Add the six new files (2.1). Wire the five touch points (2.2). Add `siteHome: "../"` and the self-check to `subjects/comparc-a/notes.config.ts`; add `siteHome` to `projects/types.ts`; add the `--qa-facts` line and the key check to `scripts/publish.ts`.
2. `askCore.check.ts` and the existing self-checks pass; `publish.ts --dry-run --serve-copy` builds; note the size line.
3. Browser checks 121 to 146 on that build, in a Codex agent through the Helium extension as `UI_ACCEPTANCE.md` requires. Checks 141 and 142 only after the user has said yes to one test chat in each account.

**B. comparc-b.** Its `src` is the same as comparc-a's today (`diff -rq` shows no difference): copy the same new files and the same edits, then `diff -rq` again to prove it. Config lines as in A. Build; the size line must read at most 17.0 MB (expected about 16.63). Browser checks 122, 128, 131, 136 (the "other part" half) and 138 on Part 2.

**C. The template** (`skill/template/web-app`). The same new files. The edits go into the template's own versions of `shortcuts.ts` (it has the key trace and `secPin`), `Help.tsx` (it has `PIN_ROWS`) and `Chrome.tsx` (it has the "Diagrams beside the text" switch; the row goes after that switch, before "Keyboard shortcuts"). `projects/types.ts`, `scripts/publish.ts`, and `skill/scripts/new-project.ts` and `intake.ts` (write `siteHome: "../"` for a project made inside a site repo, add the self-check, refuse the reserved prefix). The template's regression checks pass.

**D. The home page.** `skill/scripts/site.ts`: the Settings panel and its script in `renderIndex`, the reserved prefix in `addSubject`. `skill/scripts/site.check.ts`: block 9.2. Then `node skill/scripts/site.ts render` and `site.ts check`. Browser checks 147 and 148 on the rendered page served locally. Note: `site.ts`, `site.check.ts` and `docs/index.html` had uncommitted changes from other work on 2026-12-09 (the zip download, the icons, `writeHome`, an optional "Make notes for your own course" section). This spec was checked against that working copy; build on whatever is current and read the file again first.

**E. Docs.** `skill/references/UI_DECISIONS.md`: a new section A.6 "Ask AI about a selection" with the rules of sections 0, 3, 5 and 6 of this spec in the file's own style. `skill/references/UI_ACCEPTANCE.md`: the checks of 9.1, the extension limits named there, and the `--qa-facts` placeholders. `skill/template/README.md`: `siteHome`, the site key, the reserved prefix, and the Settings panel in "The site" section. `skill/references/MECHANICAL_CHECKS.md` if it lists the built file checks of `publish.ts`.

**F. Release.** Publish both parts, `site.ts add` each with `--expect`, `site.ts check`. The home page and the two parts go up in one push, so "Edit the prompt" never lands on a home page without the panel.

Order between this and the themes work: either can land first. This feature adds one line to `OptionsPanel` and its own CSS file, so a merge is a one line conflict at most.

## 12. Not in this version

- A prompt editor inside the notes page. The home page is the one place, as decided; the price is that an offline copy uses the standard prompt (open question 2).
- An "Off" choice. If the button turns out to be in the way for a reader who selects text while reading, a third button "Off" in the Aa row is a small addition (`ai: "off"`).
- Typing a question of one's own before sending. The prompt box of the assistant is the place for that.
- More assistants, a model parameter, ChatGPT's search or temporary chat modes.
- The slide's text in the prompt (`SLIDES[key].text` exists; it would cost link length).
- Asking from the large figure and slide views or the side panel (they are dialogs or pictures).
- The Operating Systems page: its project is not in this repo, so it has no Ask button until it is published again from the updated template. The home page panel's wording ("in the notes") stays true for it once it is.

## 13. Open questions for the user

1. **"The side button."** I read this as a button beside the selected text, and put it in the right margin level with the selection, moving it under the selection only where there is no margin. If a button always directly at the selection (as Medium and Notion do) is preferred, `data-place="under"` becomes the only placement: one line of the placement rule, nothing else changes.
2. **Offline copies cannot edit the prompt.** They keep the choice of assistant and use the standard prompt. Is that enough, or should a saved copy have its own small prompt box in the Aa menu (about 2 KB more)?
3. **Two real test chats.** Checks 141 and 142 each put one test chat in your ChatGPT and Claude accounts. Everything else runs without opening either site. Is that all right?

## 14. Sources

Full list with what each one supports and how sure it is: `RESEARCH.md`. The ones the design rests on:

- Claude link, prefill only, cut at about 14,000 characters: https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link and https://stackoverflow.com/questions/79319474/
- ChatGPT `?q=`, auto send and the 2025 restriction on it: https://www.tenable.com/security/research/tra-2025-22 ; a 2026 report that it still sends: https://github.com/agilek/ask-ai-widget
- Link length: https://developers.cloudflare.com/support/troubleshooting/http-status-codes/4xx-client-error/error-414/ and https://pulsetic.com/errors/414-request-uri-too-large/
- `window.open` with `noopener` returns `null`: https://developer.mozilla.org/en-US/docs/Web/API/Window/open
- Selection buttons elsewhere: Medium https://help.medium.com/hc/en-us/articles/214406358-About-highlights ; Notion https://www.notion.com/help/guides/5-ways-to-get-more-value-out-of-your-reading-list-with-notion-ai ; Google Docs https://support.google.com/docs/answer/65129 and the complaint about its margin button https://support.google.com/docs/thread/240742925/ ; Kindle https://goodereader.com/blog/kindle/kindle-changes-how-highlighting-notes-and-definitions-work
