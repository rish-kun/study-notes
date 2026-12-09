# Lecture slide clipboard feasibility

**Verdict: Works with caveats.** In Helium on macOS, both launch methods copied the slide as a PNG and opened ChatGPT with an unsent, prefilled prompt. ChatGPT accepted the exact recovered PNG and correctly described it when the extension delivered it through its virtual clipboard. A physical Cmd+V from the browser clipboard into ChatGPT remains unverified because the extension intercepts paste shortcuts.

## Clipboard and ChatGPT launch

| Control | Clipboard result | ChatGPT behavior |
| --- | --- | --- |
| A, scripted open | Write resolved in both runs. An independent repeat recovered the exact PNG after the new tab opened. | New ChatGPT tab opened both times. Prompt was in the composer with Send available. No automatic send. |
| B, real link | Write resolved in both runs. An independent repeat recovered the exact PNG after the new tab opened. | New ChatGPT tab opened both times. Prompt was in the composer with Send available. No automatic send. |
| C, copy only | Write resolved. An independent repeat recovered the exact PNG. | Opened zero tabs. |

The localhost page reported a secure context and PNG ClipboardItem support. No permission prompt was visible in the extension's tab view, and each write resolved without any permission interaction. The extension exposes the webpage view, so the browser's permission UI could not be inspected directly.

A logged a null return from `window.open` with `noopener`. The new tab appeared on both runs, so the null return was consistent with that option. Neither A nor B showed pop-up blocking or a clipboard focus error. The clipboard promise resolved after the launch call or link click for both A and B. The timestamps measure those events and promise completion. They do not measure the moment the browser switched focus.

Both URLs opened with the `q` parameter. ChatGPT then cleared the query string and kept the complete prompt in the composer. C served as the copy-only control.

| Page log event | Initial trial, UTC | Independent clipboard readback trial, UTC |
| --- | --- | --- |
| A, `window.open` called | 10:37:52.480 | 10:42:42.848 |
| A, `image written to clipboard` | 10:37:52.566 | 10:42:43.281 |
| B, `link clicked` | 10:38:39.517 | 10:42:41.008 |
| B, `image written to clipboard` | 10:38:39.673 | 10:42:41.697 |
| C, `image written to clipboard` | 10:38:54.341 | 10:42:35.288 |

The test page started with `10:37:45.808  secure context: true; ClipboardItem: function; supports image/png: true`.

[Full test page log](shots/img-abc-log.jpg) · [A prefilled prompt](shots/img-a-prefill.jpg) · [B prefilled prompt](shots/img-b-prefill.jpg)

## Paste and independent clipboard verification

- The extension's Cmd+V and alternate key paths (`super+v`, `Meta+v`, `Control+v`, and `Shift+Insert`) were routed to the extension's virtual clipboard. The attempts failed with `Browser Use virtual clipboard has no data to paste`. Right-clicking the composer exposed no actionable Paste item to the extension. The browser Edit menu is outside its tab controls.
- A localhost contenteditable paste target hit the same error. The first Clipboard API read on the helper page returned zero item types after the unsuccessful shortcut attempts. That run did not establish the contents immediately after C. [Initial empty read](shots/img-native-clipboard-check.jpg)
- In each independent repeat, the helper first wrote control text to the browser clipboard. I then clicked A, B, or C on the supplied test page and used the helper's `navigator.clipboard.read()` before trying any paste shortcut. All three reads returned the same `image/png`, 1280 x 720 pixels and 339,835 bytes, with identical PNG data to the same-tab control. [A readback](shots/img-a-clipboard-read.jpg) · [B readback](shots/img-b-clipboard-read.jpg) · [C readback](shots/img-c-clipboard-read.jpg)
- For the ChatGPT attachment test, I loaded that exact PNG into the extension's virtual clipboard and pressed Cmd+V. ChatGPT showed `Uploading clipboard.png`, then displayed the attached slide as `clipboard.webp`. I clicked Send once the upload completed. This verified the composer and vision response through the extension. The physical macOS shortcut still needs a manual test. [Attached slide](shots/img-chatgpt-attachment.jpg)

## ChatGPT response

ChatGPT correctly identified the slide as **IEEE 754 floating-point representation**. It described the one-bit sign, the exponent and fraction widths for single precision (8 and 23 bits) and double precision (11 and 52 bits), the value formula, the implicit leading 1 in the normalized significand, and exponent biases of 127 and 1023. These details match the Computer Architecture slide. [Response screenshot](shots/img-chatgpt-response.jpg)

The temporary localhost server was stopped and the browser tabs opened for the test were closed.
