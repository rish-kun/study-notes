# QA6 | Study notes helper 1.0.2 in ChatGPT

**Pass.** The QA5 draft replacement passed twice over a prior draft and once from an empty composer. All four additional copy-mode selections and both quick link-mode Asks held their own prompt and one correct slide. The helper did not send any prompt. I manually sent one of the verified drafts.

Tested December 10, 2026 IST in the signed-in Helium profile through the browser extension. I served `/tmp/askai-site-qa` at `http://127.0.0.1:8765`. Both notes pages showed `data-sn-helper="1"` and `data-sn-helper-version="1.0.2"` after reload. Reading options showed automatic attachment. I set Part A slide colours to **Dark** and restored **Match theme** after testing. [Dark setting](shots/qa6-a-dark-setting.jpg)

## QA5 exact reproduction

1. In Part B, select `instructions` in “Slide 4 runs five instructions that all use register $2” in `#b6`. Click **Ask ChatGPT** and leave its 687-character generated prompt unsent. ChatGPT's rendered `innerText` counted 696 characters because it adds line breaks between editor paragraphs. The helper reported 696 characters when it encountered that draft.
2. In Part A with **Aa > Slide colours > Dark**, select from the start of “Performance Equation I” in `#b49` through the end of “classes” in `#b66`. Click **Copy prompt, open ChatGPT**. The source control had `data-mode="copy"`, `data-attach="helper"`, and `data-slide="L1-28"`. Its accessible name and tooltip said the helper puts the prompt and slide in the message box. The destination was the plain ChatGPT home page with no `q` or helper token. [Source](shots/qa6-a-copy-source.jpg)
3. Repeat steps 1 and 2 with a fresh unsent Part B draft. After verifying the second Part A draft, send that draft for the answer test. Open a plain ChatGPT tab and confirm an empty composer with zero attachments, then repeat step 2. [Empty control](shots/qa6-chatgpt-clean.jpg)

| Run | Starting composer | Ready | Result | Evidence |
| --- | --- | ---: | --- | --- |
| A1 | Part B prose draft | 2406 ms | 8,425-character Part A prompt, one slide, unsent | [Draft](shots/qa6-a-copy-old-1.jpg) |
| A2 | Fresh Part B prose draft | 2370 ms | Same prompt and slide, unsent at verification | [Draft](shots/qa6-a-copy-old-2.jpg) |
| A3 | Empty | 2337 ms | Same prompt and slide, unsent | [Draft](shots/qa6-a-copy-clean.jpg) |

The three Part A composers matched the generated prompt character for character, including line breaks, after joining ChatGPT's editor paragraphs with a newline. The selection started with “Performance Equation I counts total clock cycles” and ended with “we group instructions into classes” before the closing triple quotes. Each had one remove control and one 1280 by 720 PNG preview for `L1-28`, **Performance Equation - II**. The two remaining unsent previews had identical image data, and I opened A2's preview to verify the original white background and slide number 28. ChatGPT displayed a timestamped `.webp` name for the PNG preview. [Full slide](shots/qa6-a-slide-original.jpg)

A1 console trace:

```text
[Study notes helper] waiting for the message box
[Study notes helper] message box ready after 2406 ms (quiet for 500 ms)
[Study notes helper] the message box holds 696 characters (an old draft); replacing them with the prompt (8425 characters)
[Study notes helper] prompt attempt 1 of 2: insert
[Study notes helper] prompt in the message box after insert; watching for 3000 ms that it stays
[Study notes helper] prompt in (insert), on attempt 1
[Study notes helper] attempts: input, input, paste, drop
[Study notes helper] attempt 1 of 4: input
[Study notes helper] slide preview seen after input; watching for 3000 ms that it stays
[Study notes helper] slide attached (input), on attempt 1
```

A2 logged the same sequence with its own readiness time. A3 replaced the old-draft line with `[Study notes helper] putting the prompt in the empty message box (8425 characters)`. The insert and slide both succeeded on attempt 1 in all three runs.

## Four additional copy-mode selections

Each range starts at the first character of the first block and includes the stated ending. All four used **Copy prompt, open ChatGPT** and stayed unsent. Each had one original-colour 1280 by 720 preview and one remove control. The number of characters in each composer, reconstructed from its paragraphs, matched the helper's reported prompt length.

| Part and range | Prompt characters | Correct slide | Ready | Evidence |
| --- | ---: | --- | ---: | --- |
| A, `#b66` “Inside a real program” to `#b81` “uses fewer total clock cycles.” | 7,099 | `L1-30`, More on CPI | 2311 ms | [Draft](shots/qa6-a-copy-weighted-cpi.jpg) / [Slide](shots/qa6-a-slide-weighted-cpi.jpg) |
| A, `#b83` “Instead of timing a program” to `#b99` “clock cycle.” | 12,151 | `L1-32`, MIPS Rate | 1819 ms | [Draft](shots/qa6-a-copy-mips-rate.jpg) / [Slide](shots/qa6-a-slide-mips-rate.jpg) |
| B, `#b6` “Slide 4 runs five” to `#b26` “by one clock cycle each.” | 6,878 | `L21-4`, Data Hazards and Forwarding | 2855 ms | [Draft](shots/qa6-b-copy-dependences.jpg) / [Slide](shots/qa6-b-slide-dependences.jpg) |
| B, `#b18` “The compiler sees the whole program” to `#b32` “the hardware can forward the value.” | 8,509 | `L21-5`, Software Solution | 2305 ms | [Draft](shots/qa6-b-copy-nops.jpg) / [Slide](shots/qa6-b-slide-nops.jpg) |

All four traces had the same sequence as A1. Their replacement lines, in table order:

```text
[Study notes helper] the message box holds 8600 characters (an old draft); replacing them with the prompt (7099 characters)
[Study notes helper] the message box holds 7210 characters (an old draft); replacing them with the prompt (12151 characters)
[Study notes helper] the message box holds 12363 characters (an old draft); replacing them with the prompt (6878 characters)
[Study notes helper] the message box holds 6981 characters (an old draft); replacing them with the prompt (8509 characters)
```

The served HTML was rebuilt at 00:12:06 IST, after the live Asks and before the `ask=debug` comparisons. Both Part B prompts and the QA5 prompt still matched the regenerated text exactly. Each of the other Part A drafts contained one extra `Summary of the topic:` line compared with the rebuilt debug output, for a difference of 194 and 171 characters respectively. The selected text and every other character matched. The extra lines summarized the current topics, “Weight each class by how often it runs” and “What the MIPS rate actually measures.” This comparison does not establish a whole-prompt match against the earlier source build for those two cases.

## Two quick link-mode Asks and one sent test

- Part A `circuits` in `#b4` filled the exact 1,015-character URL prompt and attached `L1-5`, **Introduction**, once. Composer ready in 2879 ms. [Draft](shots/qa6-a-link-circuits.jpg) / [Slide](shots/qa6-a-link-slide.jpg)
- Part B `instructions` in `#b6` filled the exact 687-character URL prompt and attached `L21-4` once, with image data identical to the full-size Part B slide above. Composer ready in 2169 ms. [Draft](shots/qa6-b-link-instructions.jpg)

The two link Asks opened in quick succession. Both were unsent and logged `[Study notes helper] waiting for the message box and the prompt from the link` and `[Study notes helper] slide attached (input), on attempt 1`. Neither logged a prompt attempt. Reloading the Part B destination produced zero attachments, no fallback note and no new helper lines.

**Sent A2, 9/10.** The conversation showed one user message with one 1280 by 720 attachment. The answer quoted the slide's instruction to derive Performance Equation II from Performance Equation I, showed how the units cancel, and worked through the selected 1,000-instruction, 2 CPI, 1 ns example to get 2 microseconds. It added a weighted-CPI example beyond the selection. [Sent message](shots/qa6-a-copy-sent.jpg) / [Slide-specific answer](shots/qa6-a-copy-answer.jpg) / [ChatGPT conversation](https://chatgpt.com/c/6b19a05e-fe98-83ec-9840-93b95e9a7bdd)

## Console, limits and cleanup

- No helper warnings or errors appeared across the eleven Ask tabs. No run logged `did not keep the prompt`, needed a retry, or displayed a fallback note.
- The extension clipboard read returned zero characters after a successful copy run. The return-to-notes banner, manual clipboard fallback, and disabled-helper path remain unverified.
- I closed the QA tabs and stopped the loopback server. The single sent test remains in ChatGPT history.
