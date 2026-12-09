# QA4: Study notes helper with ChatGPT

**Works with caveats.** Tested December 9, 2026 in the signed-in Helium profile, with helper `1.0.0` and the build served from `/tmp/askai-site-qa` at `http://127.0.0.1:8765`.

## Failure and steps to repeat

1. Open `/comparc-a/` with the helper enabled. In **Aa**, keep ChatGPT and **Attach the slide image** selected. Set **Slide colours** to **Dark**. [Setting](shots/qa4-dark-slide-setting.jpg)
2. Under **From Vacuum Tubes to Moore's Law**, select `circuits` in `integrated circuits, and finally very large-scale integration (VLSI).` This is paragraph `#b4`, mapped to `L1-5`. Click **Ask ChatGPT**.
3. On the first attempt ChatGPT showed the exact 1,015-character draft and the context line `The attached image is the lecture slide this text is based on.` It showed zero image previews and zero remove controls through the later recheck, and there was no `Press Cmd+V to attach the slide` note. The console nevertheless logged `[Study notes helper] slide attached (input)`. The prompt stayed unsent. [First attempt](shots/qa4-part-a-prose-chat.jpg)
4. Selecting the same word and clicking **Ask ChatGPT** again gave the same prompt with one attachment, the original white-background slide 5, **Introduction**. The helper logged the same `input` success. The evidence does not establish whether the first attempt briefly attached and lost the image or logged success without a usable attachment. [Retry](shots/qa4-part-a-prose-retry-chat.jpg)

## Presence and drafts

- Both notes pages and the home page had `document.documentElement.dataset.snHelper === '1'` and `snHelperVersion === '1.0.0'`. Both **Aa** rows displayed `Slide attached automatically by the Study notes helper`, with the slide switch on. Home **Settings** displayed the same status with a period and used the attached-image line in its preview. It also displayed the general Cmd+V hint above that status. [Aa](shots/qa4-part-a-aa.jpg) · [Home](shots/qa4-home-settings.jpg)
- Each successful draft contained the full generated prompt, including line breaks and the attached-image sentence as the last context line. Every checked destination was free of `#sn=` on first inspection. Each successful draft had one image and one remove control before I pressed Send. ChatGPT displayed names like `lecture-slide(3).webp`; the composer preview contained a 1280 by 720 PNG. I checked the original slide content in the rendered images. The notes selection stayed in place when I returned.

| Selection | Expected slide and result | Exact draft length |
| --- | --- | ---: |
| A prose, `circuits` in `#b4` | `L1-5`, **Introduction**. Missing on the first attempt. One correct original image on retry. [Retry](shots/qa4-part-a-prose-retry-chat.jpg) | 1,015 |
| A formula, select `2000` in the fourth inline formula in `#b51` | `L1-28`, **Performance Equation - II**. One correct original image with a white background while the source slide displayed Dark. The full formula was serialized once as TeX. [ChatGPT](shots/qa4-part-a-formula-chat.jpg) · [Dark source](shots/qa4-part-a-slide-28-dark.jpg) | 1,068 |
| B worked solution, open **Two loads in a row** (`#l21a-q-two-load-stalls`), select `CC5` in the line `(a) Stalls. The unit stalls in CC3 and CC5.` | `L21-22`, **Hazard Detection Logic to Stall**. One correct original image. The draft included the question and the selected line's surrounding sentence. [ChatGPT](shots/qa4-part-b-solution-chat.jpg) | 1,078 |
| B table cell, `WB` in `the WB field` in the first body row, second cell of `#b31` | `L21-7`, **Pipelined Datapath with Control II (as before)**. One correct original image. The draft included the table header and full RegWrite row. [ChatGPT](shots/qa4-part-b-table-chat.jpg) | 824 |

The solution tab lost its unsent prompt and image on reload. ChatGPT opened a blank composer. It showed no second attachment, there was no fallback note, the URL stayed token-free, and the captured console had only the original helper attachment log. [After reload](shots/qa4-reload-no-duplicate.jpg)

## Sent test

I sent only the Part B table-cell draft. The conversation showed one user message with the prompt and one image. ChatGPT opened and cropped the actual 1280 by 720 attachment in its visible analysis. The answer used the diagram's `ID/EX`, `EX/MEM` and `MEM/WB` labels and explained that their `WB` sections carry the control bits, including `RegWrite` and `MemtoReg`. **9/10.** It answered the cell in the context of the diagram, defined the two signals and connected RegWrite to forwarding. The instruction examples and final recap repeated some of that explanation. [Answer screenshot](shots/qa4-part-b-table-answer.jpg) · [Test conversation](https://chatgpt.com/c/6b198fc0-fca4-83e8-b377-046ba5b0488a)

## Copy mode and fallback

- In Part A, extend a selection from `#b49` (Performance Equation I) into `#b66` (instruction classes). The 7,538-character selection showed `Copy prompt, open ChatGPT` and `data-attach="helper"`. Clicking opened a plain ChatGPT composer with one correct `L1-28` image, empty text, no token, and the `input` success log. Browser Use's virtual clipboard read was empty and it intercepted Cmd+V with `Browser Use virtual clipboard has no data to paste`. The system clipboard contents and manual paste remain unverified. [Copy-mode draft](shots/qa4-copy-mode-chat.jpg)
- No `Press Cmd+V to attach the slide` note appeared in the failed prose draft. The helper reported `input` success, so I could not exercise its fallback note on an actual attachment error.
- The extension browser URL policy rejected `helium://extensions`. I skipped disabling the helper and left the old clipboard prompt line and the stale-page hand-off warning unverified.

## Console and cleanup

No warnings or errors from the helper or notes app appeared in the captured logs. The ChatGPT pages emitted Statsig warnings about `workspace_id` and cache writes from ChatGPT assets. The helper reported `slide attached (input)` on all six draft attempts, including the first prose failure. There was no `paste`, `drop` or fallback log. I restored **Match theme** for slide colours, closed the QA tabs and stopped the server. The submitted test conversation remains in ChatGPT history.
