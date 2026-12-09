# Themes and slide colours QA 1

**18 PASS, 4 FAIL, 2 NOT CHECKED** across checks 121 to 144. These totals use the Part A scope. The failures include a mobile layout defect, two timing observations, and a conflict between the specified fill and the supplied test slide.

## Failures

1. **139, Aa at phone width.** Set the viewport to 390 × 844, choose Contrast with Match theme, and reopen Aa. The Aa button spans x=393 to 425, outside the viewport. Open it with the keyboard by focusing Reading options and pressing Enter. The panel ends at x=425. Its right edge, the fourth swatch column, and part of “Match theme (Contrast)” are clipped. The same overflow occurs with Slides hidden. At 1280 × 720 and 1024 × 600 the panel fits. [Phone reproduction](shots/panel-390x844-clipped.jpg) · [Slides hidden](shots/panel-390x844-slides-hidden.jpg) · [Short laptop panel scrolled to Print](shots/panel-1024x600-scrolled.jpg)
2. **128 and amended 80, cold Match theme timing.** Clear the five QA preference keys, load L4-10 with Slides on, leave Slide colours at Match theme, then choose Light, Paper, Sepia, and Dark. One instrumented cold run took 1,812 ms from the Dark choice to the expected `#1c1f23` paper pixel. The direct notes-tab pass observed Dark settled 707 ms after the click command returned. Dusk, Night, and Contrast settled within 1 s in the measured palette run. The palette colours and labels were correct.
3. **143, task over 50 ms during a picker walk.** With Light and Match theme on L4-10, start a Long Tasks observer, focus Match in Slide colours, and step Right through the group twice. The fixture walk recorded one 68 ms task during the initial Match → Original interval. The second cycle recorded zero tasks over 50 ms. The last image was Original, with zero queued and zero failed jobs. This was one run using sequential key events and a wait for the picture between steps. The task was not attributed to the decoder, and held-key autorepeat was not measured.
4. **132, fill expectation for L1-6.** Open L1-6 “What is Moore’s Law?” in Original, Dusk, and Contrast. Both coloured boxes have green fills in all three, with amber outlines in the converted looks. Both boxes read clearly enlarged. The numeric check asks for an amber or orange fill. The fixture starts green and the design’s palette section specifies preserving green fills. L18-38’s actual amber/orange, cyan, and neutral routes remain distinct in Dusk and Contrast. [Original L1-6](shots/slide-L1-6-original.jpg) · [Dusk L1-6](shots/slide-L1-6-dusk.jpg) · [Contrast L1-6](shots/slide-L1-6-contrast.jpg) · [Contrast L18-38](shots/slide-L18-38-contrast.jpg)

## Paper notes with Original slides

**PASS.** Aa → Theme Paper → Slide colours Original. On L1-3, the notes stayed cream at `#f4ecd8`. The side panel, large view, filmstrip, scrubber preview, slide-link preview, and separate slides window showed the original white WebP. Images had filter `none`, normal blending, and no `data-dk`. The slide box had no tint overlay. The sampled reload began in Paper and Original with no cream slide frame. All eight notes themes retained Original with the same unfiltered properties.

[Side panel](shots/paper-original-panel.jpg) · [Large view and filmstrip](shots/paper-original-large-filmstrip.jpg) · [Scrubber](shots/paper-original-scrubber.jpg) · [Slide-link preview](shots/paper-original-slide-link.jpg) · [Separate slides window](shots/paper-original-slides-window.jpg)

## Acceptance checks

| Check | Result | Evidence |
| --- | --- | --- |
| 121 Theme picker | PASS | From cleared preferences the picker selected System with “System (Dark)” on this desktop. Eight named radios in the expected two rows. Only the selected radio had `tabindex=0`. |
| 122 Theme keys | PASS | Tab from Text size entered the checked radio and the next Tab entered Slide colours. Right on Contrast wrapped to System, Left reversed it, Down from Light selected Dusk, Up returned to Light, and Home and End selected System and Contrast. The 2 px focus outline had a 4 px offset around the accent ring. The panel scroll offset held during the arrow sequence. Escape closed it and returned focus to Aa. [Keyboard focus](shots/picker-keyboard-focus.jpg) |
| 123 New themes | PASS | Sepia was light with `data-tone=sepia` and `#e8dabb`. Dusk was dark with `data-tone=dusk` and `#1e1a16`. Contrast was dark with `data-tone=contrast` and `#000`, the CSS shorthand for `#000000`. The picker labels matched. Startup sampling showed the stored tone on the first sampled frame. The Part B hop is NOT CHECKED. |
| 124 Readability and contrast | PASS | Body/link/muted contrast ratios were Sepia 11.093 / 5.995 / 5.345, Dusk 11.561 / 8.180 / 5.126, and Contrast 21.000 / 12.634 / 11.171. Paragraphs and links used their theme tokens. Code, table labels, contents, a question card, callouts, and figures were readable. Contrast showed edges around the top bar, cards, and Aa. Search marks rendered as white type on ochre and remained readable. [Contrast search](shots/contrast-search.jpg) |
| 125 Option T | PASS | Clean groups gave Light ↔ Dark, Paper ↔ Night, then Sepia ↔ remembered Night. After selecting Dusk and then Light, the shortcut recalled Dusk before and after reload. Fresh Sepia paired with Dusk. Trusted Helium input reached the shortcut. The clean-group fixture exercised the same handler and picker labels. |
| 126 Slide colours picker | PASS | The controls follow Theme and precede Diagram style. Eight titled radios in two rows use the same swatch sizes, accent ring, and keyboard behavior. Match has the accessible name “Match theme” and draws an Aa strip beside the slide. All others show a heading, text lines, and a fill. The Light match label read “Match theme (Original)”. |
| 127 Paper with Original | PASS | Side panel, large view, filmstrip, scrubber, link preview, and separate window passed on L1-3. The link preview was opened with Tab focus. The startup fixture and all eight themes passed the unfiltered Original checks. |
| 128 Match mappings | FAIL | Labels and all seven mappings were correct. The Paper and Sepia overlays reached `rgb(244, 236, 216)` and `rgb(232, 218, 187)` with multiply blending. L4-10 pixel (20, 400) was white with Original and `1c1f23`, `26211c`, `131416`, and `000000` in the dark colours. One cold Dark interval exceeded 1 s. |
| 129 Independent colours | PASS | All seven explicit choices kept their own look in both Light and Night, including the Dark paper in Night. Light tints used the original image. The converted images had `data-dk` and no active tint. |
| 130 Per-slide Original | PASS | On L4-10 the per-slide Original control gave WebP with brightness 0.88, 0.85, and 0.7 for Dark, Dusk, and Night. Contrast computed to `none`. The second press restored a converted Blob in each. |
| 131 Thumbnails | PASS | Scrubber, filmstrip, and link preview used the correct Paper/Sepia background and multiply blending. Dusk and Contrast used converted Blob thumbnails. The end-to-end L1 filmstrip sweep observed zero Original thumbnails. Visible thumbnails settled as positions were held, with dark placeholders during conversion. [Sepia filmstrip](shots/filmstrip-sepia.jpg) · [Dusk filmstrip](shots/filmstrip-dusk.jpg) |
| 132 Dusk and Contrast content | FAIL | The L1-6 acceptance wording conflicts with its green fixture, as documented above. L12-8 retained its red, blue, green, and navy, with every line readable enlarged. Dusk's smaller blue type took slightly more effort than Dark. Contrast made it clearer. The L1-2 photo retained its colours without a visible light rim. L16-17 retained its dark table panels and blue headers. [Dusk L12-8](shots/slide-L12-8-dusk.jpg) · [Contrast L12-8](shots/slide-L12-8-contrast.jpg) · [Dusk photo](shots/slide-L1-2-dusk.jpg) · [Contrast table](shots/slide-L16-17-contrast.jpg) |
| 133 Option Shift T | PASS | Trusted keys after reload gave Light match → Dark → Original, Paper match → Dark → Paper, and Night match → white Original → Night. The Sepia/Dark/Dusk sequence recalled Sepia and then Dusk. With Slides hidden, the look held and the banner said “The slides are hidden.” Help contained both requested shortcut descriptions. |
| 134 Dark slides unavailable | PASS | The specified pixel-path fixture gave decoder “no ImageDecoder”, canvas deviation 255, and source `off`. All four dark radios were disabled. Right from Sepia wrapped to Match. Dark Match used WebP with brightness 0.88, Paper/Sepia tinted, and Original was unfiltered. Option Shift T left Original selected and displayed the unavailable message. The fixture captured zero page errors or unhandled rejections. |
| 135 Slides window | PASS | Active window synchronized Original, Paper, Sepia, Dusk, and Contrast, and followed new theme tones with Match. In the sampled run explicit updates reached the window within 198 ms after the notes click returned. The focus was on window display. Print preview and the Part B hop are NOT CHECKED. The shipped print CSS hides the tint overlay and shows the original for converted slides. |
| 136 First paint | PASS | The first sampled frame in the startup fixture already had `data-slide-look=sepia` or `dusk` from the stored choice. Sepia’s first slide frame showed the tint. Dusk set `data-slides=dark` and used `#26211c` on the first slide box before a converted image appeared. Paper + Original began without a tint. The Part B hop is NOT CHECKED. |
| 137 Saved values | PASS | Seeded legacy `dark`, `original`, and `match` selected the correct radios. Invalid `banana` selected Match. Legacy themes `night` and `paper` were retained. Seeded course `sepia` won over part `dark`. |
| 138 Diagrams | PASS | Sepia used multiply and `#f3ead4`. SVG ink in Dusk was `rgb(86.275%, 82.353%, 76.078%)`, with the matching brown surface. Contrast had white ink and black surface. Dark and Night had the established grey-white ink. Diagram style Paper used `#d3cab9` in Dusk and white in Contrast. Figure 11 matched the pinned source and `data-tone` in each sampled state. Section pane and frame-by-frame continuity during the switches are NOT CHECKED. [Dusk figure](shots/reading-dusk.jpg) · [Contrast figure](shots/reading-contrast.jpg) |
| 139 Panel fit | FAIL | At 1280 × 720 the panel ended at y=602.5. At 1024 × 600 it ended at y=577.5 and scrolled internally by 113 px with no page movement. At both laptop sizes all three text sizes fit Original, Contrast, and the one-line Match label. At 390 × 844 the right side clipped. The viewport override was reset. [1280 × 720](shots/panel-1280x720.jpg) · [1024 × 600](shots/panel-1024x600-scrolled.jpg) · [390 × 844](shots/panel-390x844-clipped.jpg) |
| 140 Print | NOT CHECKED | The Helium extension did not expose print-preview inspection or print media emulation. The built stylesheet has a white `--bg` and `#111` `--text` in its print rule, including `[data-tone]`. |
| 141 Project with dark slides off | NOT CHECKED | The supplied Part A build has dark slides enabled. Check 134 exercised the separate browser-unavailable path. |
| 142 Accessible names | PASS | Helium exposed “Theme” and “Slide colours” as named radio groups, with the specified names for all sixteen radios. Switching swatches left existing status text unchanged. |
| 143 Switching cost | FAIL | One 68 ms Long Task was recorded in the initial Match → Original interval of the two-cycle fixture walk. The second cycle had zero tasks above the threshold. The last rendered selection was Match theme (Original), and conversion finished with zero queued and zero failed jobs. Key repeat cadence is NOT CHECKED. |
| 144 Size | PASS | QA build 20,903,491 bytes. Published baseline 20,892,485 bytes. Delta 11,006 bytes within the 16,384-byte cap. The implementation dry run was green for Part A. [Implementation size check](../impl/size.txt) |

### Existing checks

| Check | Result | Evidence |
| --- | --- | --- |
| 78 Theme swatches and persistence | PASS | Part A and the displayed slides window passed with the startup and shortcut observations above. The Part B hop is NOT CHECKED. |
| 79 Slide picker | PASS | See 126. |
| 80 Match Light, Dark, Night | FAIL | Exact pixels and attributes passed. See 128 for the observed cold Dark timing miss. |
| 81 Colour matrix | PASS | See 129. |
| 82 Filters | PASS | See 127 to 130. Converted fronts and global Original had filter `none`. |
| 88 Per-slide Original | PASS | Per-slide control and filters passed as in 130. Persistence after navigating away and after a reload is NOT CHECKED in this round. |
| 89 Slide shortcut | PASS | See 133. |
| 91 Slides window | PASS | Active sync as in 135. Print and Part B are NOT CHECKED. |
| 95 Blocked pixels | PASS | See 134. |
| 96 Startup | PASS | Part A frame samples as in 136. The Part B hop is NOT CHECKED. |
| 49 Pinned figures | PASS | The pinned and inline SVG sources matched through the theme walk, including Sepia, Dusk, and Contrast, with both Diagram styles exercised in dark themes. Frame-by-frame transitions are NOT CHECKED. |
| 115 Section pane | NOT CHECKED | Part A has a side-panel pin. It does not expose the template’s “Diagrams beside the text” section pane. |

## Reading ratings

Scores are subjective. Each notes theme was paired with Original, Match, and explicit Paper. I compared Lecture 4’s body text, muted labels, blue links, assembly code, MIPS register table, worked question or callout, and Figure 11.

| Theme | Score | Reading impression | Screenshots |
| --- | ---: | --- | --- |
| System | 8 | Resolved to Dark on the tested system. Body and code stayed clear. Muted contents entries and figure labels had the same softer emphasis as Dark. | [Picker](shots/theme-system.jpg) · [Figure](shots/reading-system.jpg) |
| Light | 9 | Crisp body, links and small table type. Code has enough shading to mark a change in content. Some tinted callouts are visually close to the surrounding pale page. | [Picker](shots/theme-light.jpg) · [Figure](shots/reading-light.jpg) |
| Paper | 9 | Easy for sustained reading. Blue links stand out, and the subdued code, table surfaces, and figure paper feel consistent. Small muted labels take slightly more attention. | [Picker](shots/theme-paper.jpg) · [Figure](shots/reading-paper.jpg) |
| Sepia | 9 | Tan and brown feel warm without making code or table type hard to read. Blue links remain distinct. Fine figure strokes and muted secondary copy are softer than in Light. | [Picker](shots/theme-sepia.jpg) · [Figure](shots/reading-sepia.jpg) |
| Dark | 8 | Readable blue links and comfortable body and code. Table and question boundaries are subtler than in Contrast. Figure palette is balanced. | [Picker](shots/theme-dark.jpg) · [Figure](shots/reading-dark.jpg) |
| Dusk | 9 | Warm surface and softer text suit a longer session. Muted labels remain legible, and figure surfaces agree with the brown paper. Secondary table rules are understated. | [Picker](shots/theme-dusk.jpg) · [Figure](shots/reading-dusk.jpg) |
| Night | 8 | Good in a dim room. Code and body remain clear against near-black. Some muted labels, card edges, and thin figure strokes are harder to scan. | [Picker](shots/theme-night.jpg) · [Figure](shots/reading-night.jpg) |
| Contrast | 9 | Clearest small notes text, links, search marks, and boundaries. The white type and harder card edges feel more intense over a long read. | [Picker](shots/theme-contrast.jpg) · [Figure](shots/reading-contrast.jpg) |

## Slide-colour ratings

Each explicit colour was judged on L4-10 text, L1-6 fills, and the L18-38 dense datapath. I also compared L12-8 coloured text, L1-2 photography, and L16-17 dark table panels in Dark, Dusk, and Contrast.

| Slide colour | Score | Reading impression | Datapath sample |
| --- | ---: | --- | --- |
| Match theme | 9 | The preview makes its meaning clear, and the slide follows the reading surfaces automatically. Readability varies with the resolved palette. The timing miss is listed above. | [Match in the Dusk picker](shots/theme-dusk.jpg) |
| Original | 9 | Sharpest match to the lecturer’s colours, including true greens and the thin diagram labels. Its white field can be bright beside dark notes. | [L18-38](shots/slide-L18-38-original.jpg) |
| Paper | 9 | Small step down in glare. Red text and green fills remain clear, and thin paths still separate well. | [L18-38](shots/slide-L18-38-paper.jpg) |
| Sepia | 8 | Warmer and visibly darker than Paper. Dense coloured lines remain distinguishable, though the smallest red labels and pale fills lose a little separation. | [L18-38](shots/slide-L18-38-sepia.jpg) |
| Dark | 8 | Solid default for low light. Coloured routes stay distinct, and the green quote boxes are legible enlarged. Tiny diagram labels benefit from the large view. | [L18-38](shots/slide-L18-38-dark.jpg) |
| Dusk | 8 | A comfortable warm paper. Green boxes and the orange/cyan paths stay distinct. The lower-contrast fine red and blue text is the first thing to soften compared with Dark. | [L18-38](shots/slide-L18-38-dusk.jpg) |
| Night | 8 | Low glare. Diagram hues and boxes retain their identities. Thin labels and red bullet text need closer attention in the side panel. | [L18-38](shots/slide-L18-38-night.jpg) |
| Contrast | 9 | Best legibility of the dark options on the small type and fine lines examined. Coloured headings, green fills, and amber/cyan paths retain their identity. White on black is noticeably more intense. | [L18-38](shots/slide-L18-38-contrast.jpg) |

## Scope and console

Part A ran over loopback in Helium through its browser extension. The served file SHA-256 was `605af44f0598104b9417ce15a1f4cf2fb5ee01f57498ffa8726d5ac0ccc415d6` before and after testing. A temporary localhost fixture seeded the five scoped preference keys, observed exact palette pixels and Long Tasks, and provided separate startup and unavailable-pixel variants. All application interaction used the Helium extension. The fixtures were removed and the server was stopped. Part B was outside this round.

Initial browser logs included repeated bridge connection messages reading “Could not establish connection. Receiving end does not exist.” They coincided with extension timeouts. The later browser console sweeps returned no errors or warnings. The startup and unavailable-pixel instrumented page error/rejection lists were empty.

Tint changes settled to the expected styles in browser observations. Reduced-motion behavior and a frame-by-frame sweep across every tint transition are NOT CHECKED. The photo and table screenshots are illustrative. The preserved lecture imagery and the tab titles established the selected slides, and the exact paper pixel checks were on L4-10.
