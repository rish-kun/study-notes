# Browser acceptance checklist

Browser QA runs in a Codex agent through the Helium extension (`cua`), role `general` or `test`, normal speed (never a fast tier). Model: GPT-6.1 Terra at medium or high effort, unless the user names another Codex model for the task (this user named GPT-6.2 Sol for these projects; ask if unsure). A Claude agent drives Helium (`mcp__helium-browser__*`) only with the user's explicit permission. Never T3 preview, shell Chrome, CDP, Playwright or Puppeteer. The role must let the tester save notes and screenshots (never `review`). Before reporting itself blocked, the tester lists the browsers through `cua` and stops only when no Helium connection exists. The tester works on the served copy of the exact candidate build (below). It reports a table (check, pass, fail, not checked, not applicable, note), new problems with severity, the extension limits that left a check unverified, and a verdict.

Known limits of the browser extensions. Each check below that needs one of these is reported "not checked (extension limit)" unless it was verified another way (a synthetic event, a unit test), and the report says which way: Option plus wheel arrives without `altKey` (22, 31); a held-pointer drag cannot be interrupted with Escape (18); reduced motion cannot be switched on (51); the print preview is not visible (54); the window cannot always be set to an exact width (2, 3, 7, 9: compute the expected values from the real `W`); a second window or tab may not be openable (48, 50). The extension also scrolls a target to the window centre before clicking, which moves the page by itself: measure reading-position checks with a keyboard route (Tab and Enter, or a shortcut) or a coordinate click.

## Before the checks: the build and this project's facts

1. **The exact candidate.** After the accepted parts are promoted (`promote.ts accept`), run `node web-app/scripts/publish.ts --dry-run --serve-copy /tmp/<project>-qa` and record its `build ... sha256` line. The folder then holds only that file. Serve it with a harness background `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/<project>-qa` (Helium refuses `file://`), on a port no other project's test uses, so its origin and storage are its own. The tester notes the sha256 in the report; the published file must have the same one. If QA needs a different storage prefix, build that variant from the same promoted sources, record the config difference, and check the release build's hash separately.
2. **Project facts.** Run `node web-app/scripts/publish.ts --qa-facts` and give its lines to the tester. Every placeholder below comes from there, never from another project: `<prefix>` (storage prefix and the full key list), `<srclink>` (a link that opens a source page), the deck aspects, `<unit>` (the first unit's id, which a pinned figure's head shows), `<wide>` (a wide strip candidate), `<square>` (a near square candidate), the figure count, and whether a published file exists. At the start and end of every group the tester clears only the keys that start with `<prefix>:` (and nothing of another prefix on the same origin).
3. **Small projects.** Some checks need several figures: 36, 43, 44 and 47 need three, 46 needs five, 41 needs eight and 42 needs nine. A check the project has too few figures for runs on a multi-pin fixture build: use a multi-pin fixture project (any earlier project of this user with nine or more figures, built from the same template version, for example the regression build the skill's maintainers keep), served from its own folder and port, and say which build was used; otherwise report them "not checked (N figures)". With no wide strip or no near square figure, the Fill height parts of 39 are "not applicable". With no published file yet (a first release), the "equal to the published file" comparisons of 1 and 6 are "not applicable"; record the rects instead for the next edition.

## Checks

Open the served candidate in an own tab, start every group from cleared storage for the project's prefix (`<prefix>:*`) and clear it again at the end. Medium text unless a step says otherwise. "Rect" is `getBoundingClientRect()`; tolerance 2px. Use `W = document.documentElement.clientWidth` in the reference function (paste `autoWidth` and `panelLayout` from b.2 and `rowLayout` from c.2 into the console); where a window cannot be set to an exact width, compute the expected values from the real `W` and say which width was used.

**Layout**

1. Slides off, no pins, Focus off, then on: no `.side` in the DOM; `.app` has none of `has-side`, `is-folded` (Focus off); the rects of `.sidebar`, a `.fig-group` card and the first prose paragraph equal those of the currently published file at the same window size.
2. Width 1440, Focus on, press Slides: `.app.has-side.has-slides.is-folded.is-focus`. `.side` rect: left `W - 439`, width 439, top 52. A card is 945 wide with its left edge at 28. No part of `.side` intersects any card. `document.documentElement.scrollWidth <= W`.
3. Same at 1280, 1680, 1920: panel 390, 592, 720; cards 834, 980, 980; card left edge 28, 40, 96; distance from the panel's right edge to the window's right edge 0, 40, 96. At 1680 and 1920 the left margin of the cards equals the right margin of the panel.
4. In each of 2 and 3 the slide stage is `panel - 32` wide (border box) and its image box has the deck's aspect within 1 percent.
5. Width 1440, Focus off, press Slides: the contents rail is not visible, the menu button is visible, `.app.is-folded` without `is-focus`, the Focus button shows `aria-pressed="false"`, the layout rects equal step 2. The one time toast about folded contents shows the first time only. The menu button opens the contents as a drawer over the notes.
6. Press Slides again: the rail is back at 308, no panel, rects as in step 1.
7. Width 1680, Focus off, Slides on: three columns: `.sidebar` 308 wide and full height (its list is `window height - 52 - head` tall, not 128), `.side` 512 wide and flush right, cards 804. At 1920: panel 576, cards 980.
8. Width 1920, Focus off, Slides on, then press Focus: the rail leaves, the panel becomes 720 wide with 96px on its right; press Focus again: back to 576 and flush.
9. Text size small at 1470, Focus off: three columns (threshold 1444), panel 386, cards 720. Text size large at 1512, Focus off: two columns (threshold 1602); at 1680: three columns, panel 438, cards 878. Expected rects from `panelLayout(W, 16 or 19.5, false, null)`.
10. With the panel open, scroll the notes until Back to top shows: its rect lies inside the panel's bottom 44px, to the right of every tab; jump through a contents link and let the Back chip retire: the round Back button sits beside it, same row. With the panel closed both are where they are today.
11. Practice and Revise views: the panel stays, same rects.
12. Anchor: at 1440 in Focus, note the block at the reading line (35 percent of the window height), press Slides: the same block is within 2px of the same y. Same when pressing Slides off, and when the first pin opens the panel.
13. Slides to the separate window (⌥⇧L) with no pins: the panel closes, the "Slides are in a separate window" row is at the top of the contents rail (Focus off, three columns width). With one pin: the panel stays and the row is at its top. Bring back: the slide returns in the panel.

**Column divider**

14. `.sp-div-col` exists with `role="separator"`, `aria-orientation="vertical"`, a 12px wide rect centred on the panel's left edge, and a visible grip at mid height. Hover: cursor `col-resize`, 2px line.
15. Drag it 100px left at 1440 in Focus: panel 539, cards 845, the block on the reading line within 2px of its y. `localStorage['<prefix>:panel']` holds `"w":539`.
16. Drag far left: the panel stops at 771 (1440) and the prose column is still 612 wide. Drag far right: stops at 320.
17. Drag to within 8px of 439 and release: panel 439, stored `"w":null`.
18. Press Escape during a drag: the width from before the drag returns and storage is unchanged.
19. Double click the divider: automatic width, `"w":null`.
20. Tab to the divider: 2px accent line; ← makes the panel 16px wider, → 16px narrower, Shift with an arrow 64px, Home 771, End 320, Enter automatic. `aria-valuenow` follows.
21. ⌥⇧← and ⌥⇧→ with focus in the notes: 32px steps. ⌥⇧0: automatic, toast "Panel sizes reset".
22. With the pointer over the slide, hold ⌥ and scroll sideways: the width follows; without ⌥ the same gesture changes nothing in the layout. ⌥ plus wheel directly over the divider changes the width.
23. In three columns at 1680, drag far left: the panel stops at 528 and the contents rail stays. Press Focus: the saved width applies up to the two column maximum.
24. Reload: the dragged width is restored. Set 700 at 1920, resize the window to 1280: the panel shows 611; resize back to 1920: 700 again.
25. During any drag the slide image keeps its aspect (width over height within 1 percent of the deck's) and is never cropped.

**Row divider and slide height**

26. Slides on, no pins: no `.sp-div-row`; the slide card has its natural height `(p - 34) / aspect + 100`.
27. Pin one figure: `.sp-div-row` appears between slide and board; slide region height equals `rowLayout(...).slideH` with the deck's aspect from the project facts (404 at 1440 by 865 for a 4:3 deck).
28. Drag it up 120px: the slide region is 120px shorter, the stage is `(region - 100) * aspect` wide and centred, the meta row and scrubber keep the full width, and the pinned picture grows. The stored `split` is the new height over (window height minus 96).
29. Drag it far up: it stops at 196, and 40px further the slide folds to a 58px bar with number, previous, next and scrubber; the picture is hidden. The chevron tool unfolds it; so do ⌥⇧↓ and a double click on the divider.
30. Drag far down: the slide stops at its natural height or where the board has 150px left, whichever comes first.
31. ⌥ plus up and down scroll over the panel moves the divider; ⌥⇧↑ and ⌥⇧↓ move it 32px; focused, ↑ ↓ move 16px, Enter resets.
32. Unpin the last pin with the slide folded to its bar: the slide shows in full. Pin again: the bar state returns.
33. Reload: split and bar state are restored.

**Pins**

34. Pin Figure 1 from its caption bar at 1470 by 795 with the contents open and Slides on: the picture's rect lies completely inside the board's rect (no clipping), its aspect equals the diagram's within 1 percent, and its width equals `min(stage - 12, 2 * natural, (stage height - 12) * aspect)`.
35. The pane's head shows "<unit>", "Figure 1" and the caption on at most two lines; neither label is a link. Buttons named Explanation, Open large and Go to source are visible with text.
36. Pin Figures 2 and 3: three tabs in pinning order, the third selected and shown; the first two pins are unchanged in storage (no fold field, nothing altered). Click the tab of Figure 1: it shows.
37. ⌥⇧] and ⌥⇧[ step through the tabs and wrap; ⌥⇧O opens the selected one large; Escape returns focus to its picture.
38. Explanation: the note appears below the picture inside the board (its rect is inside the board's rect), the picture refits, the note is at most 40 percent of the pane. A figure without a note has no Explanation button.
39. Pin a wide strip (`<wide>`; in the OS notes `p4-gantt-rr-q20`): Fill height is offered; pressed, the picture is as tall as the stage (at most 2 times its natural height), the stage scrolls sideways only and the page does not. A near square figure (`<square>`; in the OS notes `p4-burst-cycle`) has no Fill height button.
40. Go to source: the notes scroll to the figure, the Back chip shows, Back returns. The pin stays selected.
41. View switch with three pins, Slides off, 1440 by 865: All view shows three panes, each picture complete, no scrolling in the board. Add pins up to eight: every pane stays at or above `max(72, 0.6 * natural height)`; the board scrolls only if those minimums exceed its height, and then with a visible scrollbar.
42. Pin a ninth figure: toast "8 diagrams are pinned. Unpin one first.", still eight tabs.
43. With three pins, unpin one from its pane: the tab goes, the neighbour is selected, an Undo chip shows in the strip for about 10 seconds; clicking it restores the pin at its old place and selects it.
44. Unpin all (button in the strip, then again with ⌥⇧D), once with Slides on and once with Slides off: the board and strip go (with Slides off the whole panel closes), a toast names ⌥⇧D and stays about 6 seconds; ⌥⇧D restores all pins in order with the same selection. Unpin the only pin from its pane: same toast, ⌥⇧D restores it. Pin a new figure after an Unpin all, then ⌥⇧D: it unpins that one.
45. ⌥D with a figure on the reading line pins and unpins it with a toast; with no figure on screen: "No diagram on screen to pin." The Pin buttons on the figure and in the peek follow, and their titles say "side panel".
46. Reload with five pins, the third selected, Explanation on for one, Fill height on for another, All view: everything is restored and the selected pane is in view. Storage holds `"v":2`, `active`, `view`.
47. Write a `v: 1` value by hand (three pins, newest first, one with `zoom: true`) and reload: three tabs in reverse order, the newest selected, Fill height on for the zoomed one, no console error. Write an unknown id: it is dropped silently.
48. Two tabs of the same file: a pin made in one appears in the other.
49. Dark theme with diagram style Dark and Paper: the pinned image has the same `src` and tone as the figure in the notes; switching theme shows no unfiltered frame.
50. Separate slides window: no pins and no dividers in it.

**Motion, accessibility, regression**

51. With motion allowed the panel slides in over about 220ms and the column moves without a jump; a reset animates about 160ms; dragging has no lag animation. With `prefers-reduced-motion` all of it is instant. `?motion=debug` lists `side-panel-slide`, `side-reset`, `pin-in`.
52. Tab order: top bar, notes, column divider, slide controls, row divider, pane tools, picture, strip tabs, view switch, Unpin all. Every pin control's accessible name contains the figure number.
53. The Help sheet has a "Side panel" table with the rows of c.5 and the three new rows of d.7, Option forms in the first column.
54. Print preview: no panel, no dividers, no Pin buttons; the article is full width.
55. With `localStorage` blocked: resizing and pinning work for the session and nothing is logged as an uncaught error.
56. Slide follow, hold (⌥[ ⌥]), follow again (⌥.), the large view (⌥O) and the scrubber work in the panel as they did in the rail.
57. Dash scan of the changed sources and UI strings: no U+2014, no U+2013.

**Source pages** (only when `--qa-facts` lists source pages and a link `<srclink>`, for example `N3-3`; otherwise not applicable. UI_DECISIONS.md A.3)

58. Slides on, Focus on at 1440. Note the block on the reading line, then click the `<srclink>` link: the large view opens on that page, its header names the document and the page ("Module 3 notes, page 3 of 11"), and the side panel still shows a unit slide (its key has no source id).
59. The page fills the stage width (at most 1040px, within 2px) with its aspect within 1 percent; the stage scrolls vertically to the page's foot and the notes behind do not scroll. Previous, Next and the filmstrip stay inside the document (Next on its last page does nothing; never a slide).
60. Step the side panel through the whole unit (scrubber, ⌥[ ⌥], follow while scrolling the section that holds `<srclink>`): no notes page ever shows in the panel or in the slides window. Search for a phrase of that page: it is listed under Slides with the document's label.
61. Close the large view (Escape, then once with the close button): the block noted in 58 is back on the reading line within 2px, and focus returns to the link.

