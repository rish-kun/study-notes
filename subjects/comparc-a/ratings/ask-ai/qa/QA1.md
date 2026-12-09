# Ask AI browser QA 1

9 December 2026. Helium extension through CUA, GPT-6.2 Sol. Tested the supplied localhost build. Part A SHA-256 `61f1d2c636fe6ef96debea9cfbed8f74a73043033de3da5a43f6e431a9428569`. Part B SHA-256 `57a6dda02a708b4c7da1efc1e121846e57ca9e1b36791579e11c148eb86f7e58`. This build uses the original prompt with lecture and slide references. The revised prompt was outside the build tested here.

## Failure

**151. FAIL. Switching to Practice leaves a stale Ask link in the DOM.** Open `/comparc-a/?ask=debug`. In Notes, go to **Quick Revision: Introduction and CPU Performance Measurement** and double-click `computer` in the first recap title, **Technology, computer structure and Performance Equation I**. Confirm the Ask button appears, then click **Practice** in the top bar. Practice becomes active and `window.getSelection()` is empty, but `.ask-float` and `#ask-btn` still exist. In this run the button's viewport top was 43,133px. The same residual link appeared after switching from a two-row Slide 18 table selection. The button was offscreen in the reproduced state. The scroll sample held its relative offset. Text size and window resize while a selection is active were not fully verified.

## Acceptance checks

`NOT CHECKED` includes checks with some verified steps and at least one outstanding required step. Evidence below names those steps.

| Check | Result | Observation |
| --- | --- | --- |
| 145 | NOT CHECKED | Initial notes page had no `.ask-float`, and the detached `?deck=1` view had none. Its status text produced an empty browser selection on double-click, so a genuine detached text selection was unverified. |
| 146 | PASS | At 1440 x 900 with Slides closed, dragging agenda prose put the button under the second line. Selecting the full sentence by triple-click gave a 7.77px vertical gap, a center within 0.3px of the end, and no overlap. The link had `_blank`, `noopener noreferrer`, and the ChatGPT query URL. The exact 200ms deadline was not instrumented. |
| 147 | NOT CHECKED | Double-click showed the button, clicking clear space removed it, and Escape removed the button while retaining the highlight. The next double-click showed it at the new word. The extension drag API completed the gesture before inspection. I could not verify the held-pointer phase or the Shift-arrow delay. |
| 148 | NOT CHECKED | In a 446px-high viewport at scroll Y 321, the two-line agenda selection ended 17.77px from the viewport bottom. The button flipped above with an 8.35px gap and no overlap. At 1280px with Slides on, I reached the table but did not obtain a stable measurement for the active selection beside `.side`. The tight top-bar case and the full five-range series remain open. |
| 149 | NOT CHECKED | Opening Search cleared the button while the dialog was open. The full exclusion matrix, including a cross-column drag and pinned caption, remains open. |
| 150 | PASS | A single `h` and a single space produced no button. Selecting `op` produced Ask ChatGPT. |
| 151 | FAIL | Reproduced twice. See Failure above. |
| 152 | PASS | The agenda sentence produced `link` and `button` debug fields. The 472-character prompt matched character for character, including quotes and line breaks. The raw debug URL matched `https://chatgpt.com/?q=` plus `encodeURIComponent(expected)`. |
| 153 | PASS | Selected the performance paragraph and display formula. All six inline TeX annotations and the display annotation appeared exactly once with their expected delimiters. A drag starting inside the rendered `500` still serialized the complete `$500$`. |
| 154 | NOT CHECKED | Header and first table body row both serialized between `|` delimiters with `| --- | --- | --- |` after the header. The numeric cell used TeX. Numbered and bulleted lists, fenced code, and the exclusion sweep for UI labels remain open. |
| 155 | PASS | Part A gave `Slide 3 of 46: Today's Agenda`, `Slides 32 and 33 of 51`, and no slide line for the first Quick Revision recap. The Part B sample prompt was not independently captured. |
| 156 | PASS | Selecting `microprocessor` in Practice produced the originating section followed by `Question 1` and `Slide 6 of 46: What is Moore's Law?`. In Revise, selecting across the hidden answer produced `____` under the Quick Revision section. |
| 157 | PASS | The full caption began `Figure 1: Moore's Law trend redrawn from Slides 7 and 8`. Selecting `multiplies` in the explanation also ended the section path with `Figure 1`. |
| 158 | NOT CHECKED | A 4,164-character browser selection showed `Copy prompt, open ChatGPT` with a plain `https://chatgpt.com/` link. Debug click recorded `copy` and a 4,365-character prompt. Real clipboard paste, toast duration, and focus restoration were deferred after the update on external handoffs. |
| 159 | NOT CHECKED | Confirmed several growing link ranges, a raw debug URL of 3,413 characters, and a longer selection in copy mode. Cmd+A selected 200,011 characters, showed no button, and Option+A gave the expected too-long message. Ten stable samples spanning the exact boundary were not captured. |
| 160 | NOT CHECKED | Ask AI showed ChatGPT or Claude pressed and `Edit the prompt` under the row. Claude propagated to the selected text, Part B, and the home Settings. A same-page notes reload with Claude selected and a full comparison of the menu order were not exercised. |
| 161 | PASS | `../#settings` resolved in a new tab to the home Settings. The no-site variant showed `This copy uses the standard prompt.` and no edit link. With `Summarise {exam}` stored on the home page, the variant still generated `Explain the following part...`. Direct `file:` navigation was outside the extension run. |
| 162 | PASS | With the agenda selected and without reloading Notes, saving `Summarise {exam}` at home changed the clicked debug prompt. Changing the home radio switched the visible bubble to `Ask Claude` and pressed Claude in the notes Aa row. |
| 163 | NOT CHECKED | Option+A recorded `key` and the same decoded query as the link. Empty selection gave `Select some text in the notes first`. Search suppressed the shortcut. Help exposed the Reading row and the privacy text for the original prompt. The current source Help rule was revised during QA. Simulator suppression, plain `a`, and the popup-blocked branch remain open. |
| 164 | PASS | Accessible name and `aria-keyshortcuts="Alt+A"` matched. The selection left focus on `main` and did not announce the new action. The link had tab index 0 at the end of the page, and focusing it and pressing Enter showed a solid outline and recorded `button`. A full sequential Tab traversal was not performed. |
| 165 | NOT CHECKED | Deferred for the revised prompt. See timing note below. |
| 166 | NOT CHECKED | Deferred for the revised prompt. See timing note below. |
| 167 | NOT CHECKED | Light measured `rgb(31, 95, 139)` on white, approximately 6.84:1, with a visible border. A solid keyboard focus ring was observed separately. Extension timeouts interrupted collection for the remaining themes. |
| 168 | NOT CHECKED | The extension exposed viewport sizing. A 390px viewport does not exercise a phone's native selection handles, callout, or long press. |
| 169 | PASS | Motion debug reported `ask-in 120ms`, with a roughly 122ms normalized observation. The `ask-in` rule animates opacity. The live stylesheet has a print rule hiding `.ask-float`. Print preview and reduced-motion emulation were not exercised. |
| 170 | NOT CHECKED | Compared the actual files against `docs`: Part A +19,768 bytes and Part B +19,743 bytes, both below 20,480 bytes and within their project caps. The HTTP server log had page and icon requests only. The extension exposed no network panel or long-task observer for verifying the ten-cycle condition. |
| 171 | PASS | Settings was the final section after Reading offline. Initial ChatGPT, standard prompt, sample preview and disabled Reset matched. Removing `{selection}` gave the exact validation message, `aria-invalid="true"`, a red border and a disabled Try link. Reload kept the last valid template. A valid template showed `Saved in this browser.` and persisted across reload. `{exam}` produced the literal-placeholder notice. Reset restored the standard prompt and disabled Reset. |
| 172 | NOT CHECKED | Claude changed the Try label and the decoded link matched the preview. The notes row updated across tabs. `/#settings` landed on Settings. At 390px, the client and scroll widths were both 375px. In system dark, the cards and Settings box used the same background, border color and 8px radius. Light theme parity and the browser-wide network trace remain open. The local HTTP log showed only the pages and icons. |

## Implementation risks and browser console

- Real text geometry held on the measured under, above and table selections. The stale Practice link is reproducible after the selection clears. The lazy-layout repositioning case remains open.
- Double-click, Escape, pointer selection, cross-tab relabeling and Enter activation worked in the exercised cases. Separate pointer hold, keyboard debounce, touch delay and popup-blocked keyboard fallback were not verified.
- The rendered Part A passage IDs differed from the notes in IMPL section 6. The matching text was at `#b38`/`#b39` for the maths, `#b25` for the table and `#b410` for the two-slide paragraph. These checks used the text to identify the passages.
- The extension's console API returned zero warnings or errors for Part A, Part B, the home page and the no-site variant when sampled. The local server logged repeated `404` responses for the browser's `/favicon.ico` request. The explicitly linked `/favicon.png` loaded successfully.
- The local home Settings were restored to ChatGPT and the standard prompt, and the Notes theme to System. I used the test origin's initial UI defaults as the baseline. I did not read or clear the raw storage blob. The test tabs were closed, the viewport override reset, and the local server stopped.

## Earlier assistant observations

The original brief authorized one opening per assistant. Both opens occurred before the instruction to defer real chat testing arrived. Both account tabs were closed afterwards without pressing Send. ChatGPT and Claude each rendered all 472 characters of the original agenda prompt. Joining their composer paragraph text with one newline per paragraph gave an exact match to the home preview after substituting the known lecture, section, slide and selected sentence. Both stayed in the composer, and neither auto-sent. Claude initially displayed a blank composer before hydration. The local tab kept the selection and button for both opens. The two links were 689 and 690 characters. No near-6,000 URL was sent. These observations do not count toward checks 165 and 166 for the revised prompt.

## Student view

**8/10 on desktop.** The plain label and small 28px control were easy to find beside the highlight. Its measured placements stayed clear of the selection, and Escape removed it while keeping the highlight. In the agenda and table screenshots, the button covers part of the next unselected line or row. This can interrupt reading immediately after a selection. Native copy-to-clipboard and phone usability were not independently verified.

## Screenshots

- [Below the selection](shots/selection-under.jpg) and [bottom-edge test setup](shots/selection-above.jpg). The latter shows the highlight. The flipped button was measured in the DOM.
- [Table selection](shots/table-selection.jpg) and [copy mode](shots/copy-mode.jpg)
- [Settings at 390px](shots/home-settings-390.jpg), [home preview](shots/home-preview.jpg), and [motion debug](shots/motion-debug.jpg)
- Original prompt composer crops taken before the defer instruction [ChatGPT](shots/chatgpt-prompt.jpg) and [Claude](shots/claude-prompt.jpg). The ChatGPT crop shows the visible portion of its scrollable composer. Exact comparison used the full composer DOM.
