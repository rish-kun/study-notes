# QA5: Study notes helper 1.0.1 with ChatGPT

**QA4 regression passed 5/5. Copy mode exposed one draft mismatch.** Tested December 9, 2026 in the signed-in Helium profile, using the build in `/tmp/askai-site-qa` at `http://127.0.0.1:8765`.

## Failure: copy mode can show an unrelated ChatGPT draft

1. In Part B, open `#b6`, select `instructions` in “Slide 4 runs five instructions that all use register $2,” and click **Ask ChatGPT**. Leave the resulting 687-character draft unsent.
2. In Part A with **Aa > Slide colours > Dark**, select from “Performance Equation I” in `#b49` through “classes” in `#b66`. Click **Copy prompt, open ChatGPT**. The source control had `data-mode="copy"`, `data-slide="L1-28"`, and `data-attach="helper"`. It linked to the plain ChatGPT home page with no prompt query. [Source](shots/qa5-copy-mode-source.jpg)
3. The destination had exactly one correct original-colour Part A slide, **Performance Equation - II**, and displayed the entire prior Part B draft, including `instructions` as the selection. I compared the rendered text with the prior link prompt and it matched exactly. There was no fallback note and I left the draft unsent. [Mismatched draft](shots/qa5-a-copy-mode.jpg)
4. After sending the separate Part B table-cell test, I verified that a plain ChatGPT tab opened with an empty composer and repeated the same Part A copy-mode action. The new composer contained one copy of the same Part A slide and zero characters. The reload described below had also surfaced the old Part B prose text. These observations point to ChatGPT restoring a draft in this profile. [Clean tab](shots/qa5-chatgpt-plain-control.jpg) · [Copy-mode retest](shots/qa5-a-copy-mode-clean.jpg)

First copy-mode trace:

```text
[Study notes helper] waiting for the message box
[Study notes helper] message box ready after 1738 ms (quiet for 500 ms)
[Study notes helper] attempts: input, input, paste, drop
[Study notes helper] attempt 1 of 4: input
[Study notes helper] slide preview seen after input; watching for 3000 ms that it stays
[Study notes helper] slide attached (input), on attempt 1
```

## QA4 regression: Part A, Dark, circuits

After reloading both parts, each notes page and the course home page exposed `data-sn-helper="1"` and `data-sn-helper-version="1.0.1"`. Both Aa panels reported automatic attachment with **Attach the slide image** on. Home Settings showed the helper status and the attached-image sentence in the prompt preview.

In Part A, go to **Aa > Slide colours > Dark**, select `circuits` in “integrated circuits, and finally very large-scale integration (VLSI)” in `#b4`, and click **Ask ChatGPT**. Repeat from the notes page for each run. All five destinations contained the exact 1,015-character prompt, including line breaks, and one 1280 by 720 PNG preview with one remove button. All five previews had identical image data. I opened the full preview and verified the white-background, original-colour slide 5, **Introduction** (`L1-5)). The address was token-free and each prompt stayed unsent. No fallback note appeared. [Dark setting](shots/qa5-dark-setting.jpg) · [Original slide](shots/qa5-a-dark-circuits-original.jpg)

| Run | Composer ready | Attachment | Retries | Evidence |
| --- | ---: | --- | ---: | --- |
| 1 | 2159 ms | Input, attempt 1, one slide | 0 | [Draft](shots/qa5-a-dark-circuits-1.jpg) |
| 2 | 2234 ms | Input, attempt 1, one slide | 0 | [Draft](shots/qa5-a-dark-circuits-2.jpg) |
| 3 | 2151 ms | Input, attempt 1, one slide | 0 | [Draft](shots/qa5-a-dark-circuits-3.jpg) |
| 4 | 2185 ms | Input, attempt 1, one slide | 0 | [Draft](shots/qa5-a-dark-circuits-4.jpg) |
| 5 | 2406 ms | Input, attempt 1, one slide | 0 | [Draft](shots/qa5-a-dark-circuits-5.jpg) |

All five had this six-line trace, with the readiness time shown above for each run:

```text
[Study notes helper] waiting for the message box and the prompt from the link
[Study notes helper] message box ready after 2159 ms (prompt in, quiet for 500 ms)
[Study notes helper] attempts: input, input, paste, drop
[Study notes helper] attempt 1 of 4: input
[Study notes helper] slide preview seen after input; watching for 3000 ms that it stays
[Study notes helper] slide attached (input), on attempt 1
```

## Six additional Asks and the clean copy-mode retest

Every row had one original-colour slide preview, one remove button and no `Press Cmd+V to attach the slide` note. The five link-prefilled prompts matched the generated text and line breaks exactly. Each run stayed unsent through its attachment check. Each link-prefilled run logged the same six lines as the regression runs, with its own readiness time. Both copy-mode runs logged the copy-mode trace above, with the times below.

| Run | Selection | Verified slide | Draft characters | Ready | Attachment | Evidence |
| --- | --- | --- | ---: | ---: | --- | --- |
| 6 | B table, `WB` in `the WB field`, first body row, second cell of `#b31` | `L21-7`, Pipelined Datapath with Control II (as before) | 824 | 2413 ms | Input, attempt 1 | [Draft](shots/qa5-b-table.jpg) · [Original](shots/qa5-b-table-original.jpg) |
| 7 | A prose, `capacity` in `#b5` | `L1-6`, What is Moore's Law? | 997 | 2052 ms | Input, attempt 1 | [Draft](shots/qa5-a-prose.jpg) · [Original](shots/qa5-a-prose-original.jpg) |
| 8 | A formula, `2000` in the fourth inline formula in `#b51` | `L1-28`, Performance Equation - II | 1068 | 1870 ms | Input, attempt 1 | [Draft](shots/qa5-a-formula.jpg) · [Original](shots/qa5-a-formula-original.jpg) |
| 9 | B worked solution, `CC5` in “(a) Stalls. The unit stalls in CC3 and CC5.” under **Two loads in a row** (`#l21a-q-two-load-stalls`) | `L21-22`, Hazard Detection Logic to Stall | 1078 | 1898 ms | Input, attempt 1 | [Draft](shots/qa5-b-solution.jpg) |
| 10 | B prose, `instructions` in `#b6` | `L21-4`, Data Hazards and Forwarding | 687 | 2248 ms | Input, attempt 1 | [Draft](shots/qa5-b-prose.jpg) · [Original](shots/qa5-b-prose-original.jpg) |
| 11 | A copy mode, `#b49` through `classes` in `#b66` | `L1-28`, Performance Equation - II, same image data as run 8 | 687, prior Part B draft | 1738 ms | Input, attempt 1 | [Draft](shots/qa5-a-copy-mode.jpg) |
| 12 | A copy mode, same selection after the clean control | `L1-28`, same image data as runs 8 and 11 | 0 | 1769 ms | Input, attempt 1 | [Draft](shots/qa5-a-copy-mode-clean.jpg) |

The formula selection serialized as `$1000 \times 2 = 2000\text{ cycles}$` once. The table draft included the header and full RegWrite row. The solution draft included the worked question and surrounding solution text. The solution thumbnail visibly displayed the expected slide design and original colouring. I checked the full-size preview for the other distinct slides. No run needed a retry, paste, or drop.

**Reload.** I reloaded the run 9 solution tab after run 10. It showed zero images and remove buttons, zero fallback notes, no token, and no new helper lines through a later recheck. It displayed the 687-character Part B prose draft rather than the former 1,078-character solution draft. [Reloaded tab](shots/qa5-reload-no-duplicate.jpg)

**Sent test.** I sent only run 6. The conversation contained one user prompt and one 1280 by 720 slide. The answer referred to the slide's `ID/EX`, `EX/MEM`, and `MEM/WB` labels and explained the `WB` control group, `RegWrite`, and `MemtoReg`. **9/10.** The slide explanation was accurate and the opening pipeline walkthrough was longer than the selected cell needed. [Sent prompt](shots/qa5-b-table-sent.jpg) · [Slide-specific answer](shots/qa5-b-table-answer.jpg) · [ChatGPT test conversation](https://chatgpt.com/c/6b19954b-b43c-83e8-810e-6ea7073f27ed)

## Console, limits and cleanup

- No helper warning or error appeared across the twelve Ask tabs or the checked notes tabs. ChatGPT logged Statsig warnings for missing `workspace_id` and cache writes.
- The extension's browser clipboard read returned zero characters after copy mode. The clipboard write and manual paste remain unverified. Disabled-helper, stale-page and forced-fallback checks were outside this recheck.
- I restored **Match theme**, closed the QA tabs and stopped the local server. The single sent conversation remains in ChatGPT history.
