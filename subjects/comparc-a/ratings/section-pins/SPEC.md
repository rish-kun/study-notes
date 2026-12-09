# Section pins: a figure the writer keeps beside a passage

Design spec for the study-notes-site skill (template app, checker and docs). Status: ready to build. Nothing here edits the published notes or any project under `subjects/`; a page with no marker behaves exactly as today.

Paths are relative to `skill/template/web-app/` unless they start with `skill/`. "Reader's pin" means a pin of the existing pin board (`lib/pins.ts`). "Section pin" means the new thing: a figure the writer asked the page to hold beside a stretch of text.

## 0. The design in one page

1. **One marker, built like the slide marker.** The writer puts `{pin:<diagram id>}` on a `##` or `###` heading, or alone on a line above a block. On a heading it covers that heading's section; alone it covers the blocks up to the next heading. `{pin:none}` is a stretch with no figure. The innermost marker decides. One figure per stretch.
2. **The figure stays where it is in the text.** The marker never replaces a `:::diagram`. Print, phones, search, figure numbers and the large view keep using the inline figure. The marker only adds a copy beside the passage.
3. **The reading line decides.** The same line as the contents and the slide (35 percent of the window height). The figure comes when the line is inside the stretch and goes when it is outside, with a 24px band on each side of a boundary, and only once the scrolling has slowed, so a flick through ten sections changes nothing until it ends.
4. **Never twice.** While the inline copy of the figure is on screen the pinned copy is not shown. It appears as the inline one scrolls away (a hand over), and it is never shown above the figure's own place in the text.
5. **It is a temporary pane of the pin board.** No new region. The section pin is one more tab of the existing board, first in the strip, marked with the "following" dot the slide already uses. It shares the panel with the slide by the existing row divider, sits in front of the reader's own pins while its passage is read, and never changes what the reader saved.
6. **The reader stays in charge.** Keep turns it into a reader's pin. Hide removes it for this passage. One switch in the Aa panel, "Diagrams beside the text", turns the feature off for the whole course.
7. **Laptop only.** Below 1024px wide there is no side panel, so nothing is shown and the switch is hidden.

## 1. What the user asked for, and what this adds up to

The request: the writer of the notes can pin a diagram beside a part of the text; it shows on the right when the reader reaches that part and leaves when the reader scrolls past it; it is automatic.

Real notes show two cases worth serving (checked in `subjects/comparc-a/web-content/part8.md`):

- **A passage worked against one figure.** `l16-complete-fsm` is drawn at line 88, and the two questions that follow (lines 108 to 155) trace its states. By the time the reader is in the second solution the figure is three screens up.
- **A later section that reads an earlier figure.** Line 263, in another `##` section, builds every control equation from the same FSM figure, which is by then far above.

Both are covered by one marker. Everything else in this spec follows from two constraints of the existing app: the side panel is the only place on the right (nothing floats over the notes), and the reader's place may not move by more than 2px when the panel changes.

## 2. Authoring syntax

### 2.1 Grammar

```text
{pin:m3-datapath}     keep Figure m3-datapath beside this stretch
{pin:none}            no figure beside this stretch
```

- The body is one diagram id (`[a-z][a-z0-9-]*`, the id of a `:::diagram` somewhere in the project) or the word `none`. No spaces inside the braces. One id only: a comma list is an error (the comma is reserved for a later version).
- The id is a reference, like the id in `{{fig:id}}`. Rule P1 (the file's prefix) does not apply to it, so a stretch may pin a figure of an earlier part file.
- The parser forgives spaces and upper case `NONE` so the page never breaks; the checker reports each of them (FP1), as it does for slide markers.

### 2.2 Placement

1. **On a `##` or `###` heading line**, after the slide marker and before the id:
   `### Tracing lw Through the Datapath {slides:M3-14} {pin:m3-datapath} {#m3-trace-lw}`
2. **On a line of its own**: the marker alone, at the first column, with a blank line before and after, between two top level blocks. It applies from the next block on. A lone slide marker and a lone pin marker may both stand above the same block, each on its own line, in either order.
3. **Never** on a `#` heading (a chapter is too long a stretch), on a directive opener, inside a directive body, a list, a table, a paragraph, a code fence or display math, between a `:::diagram` and its `:::explain`, between a `:::question` and its `:::solution`, directly above a heading (put it on the heading line), or directly above `:::terms`. A marker in running text is removed from the page and never applies.

### 2.3 The stretch

| Where the marker is | Its stretch |
| :- | :- |
| On a `##` heading | From that heading to the next `##` or `#` heading. It runs through the `###` headings inside. |
| On a `###` heading | From that heading to the next heading of any level. |
| Alone on a line | From the next block to the next heading of any level, or to the next lone pin marker. |

- **The innermost stretch decides**: a lone marker over a `###` marker over a `##` marker. When an inner stretch ends, the one around it applies again. `{pin:none}` is a stretch like any other, so a lone `{pin:none}` ends a pin early, and `### Title {pin:none} {#id}` keeps one subsection of a pinned `##` section free.
- **A figure is never pinned at or above its own place.** When the pinned figure's `:::diagram` lies inside the stretch, only the blocks after it (and its note) are pinned. So `## Section {pin:id}` on the section that draws the figure means "from the figure to the end of the section", and the writer does not have to place a lone marker after the figure. A figure that comes after the whole stretch pins nothing and is an error (FP4): the notes never read a figure the reader has not reached.
- **The figure may be anywhere earlier**: the same section, another section, another lecture, another part file of the same page. The pane's head shows the figure's own lecture. A figure of another page of a split course cannot be pinned (it is not in this page: unknown id, FP2).
- **One figure per stretch.** Two figures at once would each be too small under the slide (a 360px board at 1440 by 865). A passage that compares two figures pins the one its steps read from and links the other with `{{fig:id}}`; the reader can pin the second by hand.
- **Overlap cannot happen**: every block resolves to at most one figure. Stretches that follow each other with the same figure and nothing unpinned between them (a `##` section and the next one) are one chain: the figure stays without a break, and Hide covers the whole chain.
- Nothing is rendered for a marker. The reading column, the search index, print and the slides window never contain it.

### 2.4 Examples

A numerical worked against the figure drawn in the same section (the figure is pinned from the block after its note):

```md
### Tracing lw Through the Datapath {slides:M3-14} {pin:m3-datapath} {#m3-trace-lw}

A load word needs all five parts of the datapath. {{fig:m3-datapath}} shows them with the path of `lw` in blue.

:::diagram m3-datapath
The single cycle datapath with the path of lw in blue.
:::

:::explain
The figure note.
:::

**Step 1.** The program counter sends its address to the instruction memory ...

(more steps, a question and its solution)
```

A run of paragraphs, ended before the section ends:

```md
{pin:m3-alu-control}

The four cases of the table read the two ALUOp wires first ...

(three more paragraphs)

{pin:none}

The next paragraph no longer reads the figure.
```

A later section that reads an earlier figure again (its first paragraph names the figure):

```md
## 3. Implementing the FSM {slides:M4-15} {pin:m4-complete-fsm} {#m4-fsm-implementation}

Every equation below is read off {{fig:m4-complete-fsm}}: a signal is the OR of the states whose bubble lists it.
```

### 2.5 Alternatives rejected

- **An option on the figure (`:::diagram id pin=section`).** Short, but it cannot pin an earlier figure beside a later section, cannot end before the section does, and would be a second syntax beside the marker a later version would still need.
- **A start and an end marker that must pair up (`{pin:id}` ... `{pin:end}`).** A forgotten end pins the rest of the lecture. Headings already end almost every real stretch; `{pin:none}` covers the rest and needs no pairing rule.
- **A wrapper directive (`:::beside id` ... `:::`).** Directives never nest in this format, so the wrapper could not hold a question, a steps card or a figure.
- **A block count (`{pin:id 5}`).** Breaks silently when a paragraph is added.
- **Sticky until the next marker, as slide markers are.** Right for slides, where every block has a slide or `none`. For pins the normal state is "nothing", so a stretch must end by itself.

## 3. Behaviour

### 3.1 Terms

- **Reading line**: `window.innerHeight * SPY_LINE` (0.35), the line `lib/scrollspy.ts` and `lib/slideSync.ts` use. At the very bottom of the page the line used is the larger of that and the top of the article's last top level block, so a stretch that ends the page can still be reached.
- **Extent of a stretch**: document y of the top of its first pinned element to the bottom of its last. Along a chain, each stretch's bottom is extended to the next one's top, so a chain has no gap.
- **Committed stretch**: the stretch the page currently treats as "being read", or none.
- **Shown figure**: the figure in the panel now, or none.

### 3.2 Which stretch is being read

`decide(committed, line, extents, fresh)` in `lib/sectionPinsCore.ts` (pure, tested with node):

1. `fresh` (first look after load, after a jump has landed, after coming back to Notes, after the switch was turned on): the stretch whose extent contains the line, else none. No band.
2. A stretch is committed and the line is no more than `BAND` (24px) outside its extent: it stays.
3. Otherwise the candidate is the stretch that contains the line. Coming from another stretch it is taken as it is (a neighbour takes over with no moment of "none"). Coming from none it is taken only once the line is at least `BAND` inside it (for a stretch shorter than 96px the band is a quarter of its height).
4. No stretch contains the line: none.

So a boundary has a 48px dead zone: enter 24px inside, leave 24px outside.

### 3.3 When a change is applied

The tracker (`lib/sectionPins.ts`) follows the slide tracker's rules and constants, with one addition. It reads no layout in the scroll handler: extents are measured once and again whenever the notes change size or rendering units come near the screen (the `rectOf` rule of `installSlideTracker`, which never lays out a far unit).

| Situation | What happens |
| :- | :- |
| A jump is still landing (`isLanding()`) | Nothing. When it has landed (`onLanded`), one fresh decision is applied at once, so no figure of a place the page passed is ever shown. |
| `markJump()` was called in the last 600ms (contents, search, links, Back, j and k) | The landing place is applied at once. |
| Scrolling faster than `FAST` (2400px per second, over the last 100ms) | Nothing is applied. |
| Scrolling slower | A candidate that has held for `DWELL` (180ms) is applied. |
| The page has been still for `IDLE` (120ms) | The candidate is applied. |
| **The change would open or close the side panel** (Slides are not in the panel and the reader has no pins) | Applied only when the page has been still for `REST_PANEL` (250ms). The notes column never moves under a scroll in progress. |
| Practice or Revise, a dialog open (search, Help, a figure or slide large) | The tracker is paused. Leaving Notes removes a shown section pin at once, with no motion; back in Notes a fresh decision is applied without motion. |
| The window is narrower than 1024px, or the switch is off | Nothing is shown; the tracker does no work. |

A layout change that the tracker itself caused (the panel opening or closing rewraps the notes) is not reader motion: the anchor guard keeps the block on the reading line within 2px, the extents are measured again, and for 400ms after such a change only the reader's own scrolling can cause another one. A stretch boundary can therefore never make the panel open and close in a loop.

### 3.4 The inline copy on screen

The pinned copy is not shown while the reader can see the inline one.

- `f` is the share of the inline picture (`#fig-<id> .fig-paper`) that is visible between the bottom of the top bar and the bottom of the window. It is 0 when the figure's rendering unit is off screen (no measurement then), when the figure is in a hidden view, or when it is not drawn.
- The inline copy counts as **seen** from `f >= 0.85` until `f < 0.6`. Between the two values the state does not change.
- Seen is checked on every tracker frame; a change of it is applied under the timing rules of 3.3.

With 2.3 ("never at or above its own place") this gives the hand over: reading down, the figure scrolls under the top bar and, once less than 60 percent of it is left, appears in the panel; scrolling back up, the pinned copy leaves once the inline one is nearly whole again.

### 3.5 The shown figure

```text
shown = the figure of the committed stretch, when all of these hold:
        the switch is on, the window is at least 1024px wide, the view is Notes,
        the inline copy is not seen, and the stretch's chain is not hidden;
        else none.
```

A stretch shorter than the screen is entered and left by the same rules; the band shrinks for a very short one (3.2), and the checker warns the writer about stretches too short to be worth a pin (FP5).

### 3.6 Motion

| Event | Motion |
| :- | :- |
| A section pin appears in a panel that is open | The pane fades in: the existing `pin-in` (160ms, opacity and a 4px rise). |
| It leaves while the panel stays open | The pane fades out: new `pin-out`, 120ms, opacity only, then it is removed. |
| The figure changes between two neighbouring stretches | The old pane is removed at once, the new one fades in. |
| The panel opens or closes because of it | The existing panel motion (`side-panel-slide` and the column shift, 220ms), with the existing reading block tint. |
| On load, and on coming back to Notes | No motion: the page is drawn in its final state. |
| `prefers-reduced-motion` | Everything is instant. |

`?motion=debug` lists `pin-in` and `pin-out`. Tabs appear and go without motion. Focus never moves when a section pin comes or goes.

### 3.7 Alternatives rejected

- **An IntersectionObserver on the stretch (shown while any part is on screen).** The figure would come while the passage is still at the bottom of the window and stay while the reader is already in the next section. The crumb, the slide and the diagram would disagree.
- **Showing the figure from the heading even when it is drawn below.** The reader would see a figure the text has not introduced, and with the panel closed it would open, close when the inline figure arrives, and open again.
- **Opening the panel at once while scrolling.** The column shift under a moving page reads as a jump; waiting for rest costs a quarter of a second.

## 4. Placement in the side panel

### 4.1 The rule

The section pin is a pane of the pin board (`components/PinShelf.tsx`), drawn by the same pane components, fitted by the same functions (`lib/pinFit.ts`). It is never written to `<prefix>:pins` and does not count toward the limit of 8.

- **Tab**: first in the strip, text "Fig 23", with the 7px accent dot of the slide's "Following your reading" state before the text. Title: "Lecture 16, Figure 23: <caption>. Shown for the passage you are reading."
- **Pane head**: lecture chip, "Figure 23", then the tag "For this passage" (0.72rem, `--text-muted`, the same dot before it), then the caption as today.
- **Tools**: Explanation, Open large and Show in notes as today. At the right end, in place of Unpin: **Keep** (the pin icon; title "Keep pinned (⌥D)") and **Hide** (a close icon; title "Hide for this passage (⌥H)").
- **Front**: in One view the section pin is the pane shown while its passage is read. The reader's saved selection (`active`) is not touched: when the passage ends, the tab the reader had selected shows again. If the reader clicks one of their own tabs during the passage, that choice holds until the next passage begins; clicking the section pin's tab brings it back.
- **All view**: the section pin is the first pane; heights are shared by `allocStack` as today.
- **The figure is already one of the reader's pins**: no second tab. That tab carries the dot while the passage is read and is shown in front by the same rule; `active` is not written.

### 4.2 States

| Slides | Reader's pins | Panel before | When a section pin is shown |
| :- | :- | :- | :- |
| on, in the panel | none | slide, empty foot | The board appears under the slide with the row divider. The slide takes the height `rowLayout` gives it: the reader's saved share, or the automatic one. At laptop sizes (1280 and 1440 wide) the automatic height is the slide's natural height, so the slide does not change at all; on a larger window it gives the board room exactly as it does for a reader's first pin (615 to 521 at 1920 by 995 with a 4:3 deck). A slide the reader folded to its bar is a bar again while the board is there. |
| on, in the panel | some | slide, divider, board | One more tab, in front. Nothing else changes. |
| off | some | board over the full height | One more tab, in front. |
| off | none | closed | The panel opens with the board alone over its full height (the largest drawing the figure can get), and closes when the pin goes. Same layout function, same anchor guard, same motion as the first reader's pin. Below 1512px with Focus off the contents fold while it is open, as they do for Slides. |
| in the separate window | any | "The slides are in their own window" row, board if pinned | As the two "off" rows, with that row on top. The slides window itself never shows pins. |
| folded away in Practice or Revise | any | | No section pin outside Notes. |

In `lib/panel.ts` the one change of meaning: `pinsIn` (and the class `has-pins`) is true when the board has at least one pane, a reader's pin or the section pin. `open`, `row`, the layout functions and the saved sizes are untouched.

### 4.3 Keep, Hide, and the switch

- **Keep** (button, or ⌥D when no inline figure is on screen): the figure becomes a reader's pin through `togglePin`, with the pane's Explanation and Fill height state carried over. It then stays after the passage ends, like any pin. With 8 pins the existing message shows ("All 8 pins are in use. Unpin one first") and nothing changes.
- **Hide** (button, or ⌥H): the pane goes and the passage's chain is hidden for this visit to the page (kept in memory, not in storage; a reload clears it). The panel says "Figure 23 hidden for this passage" with a **Show** button for 6 seconds (at the board's hint line, or in the empty foot); when the panel closed with it, the top bar says "Figure 23 hidden for this passage. ⌥H shows it again" for 4 seconds. ⌥H inside a hidden passage shows the figure again.
- **Unpin on a reader's pin that is the passage's figure**: it is unpinned as today and the passage is hidden too, so the pane does not come straight back as a section pin.
- **The switch**: a row "Diagrams beside the text" in the Aa panel, after "Show all solutions", shown only when the page has at least one stretch and the window is at least 1024px wide. Default on. Stored as `secPins` in the settings (`<prefix>:v1`) and shared across the parts of a course (`SHARED_SETTINGS`, section `settings` of `<course id>:course-prefs`), like Focus and Slides. No new storage key.
- **First time**: the first section pin a reader ever sees shows one line in the panel for 6 seconds: "This diagram goes with the passage you are reading. Aa, Diagrams beside the text turns it off." Once per course (`secPinsHint`, in the same settings).

### 4.4 Narrow windows, print, the slides window

- **Below 1024px** the panel is an overlay over the notes (`styles/panel.css`). A figure sliding over the text because the reader scrolled would break "nothing floats over the reading column", so no section pin is shown and the Aa row is hidden. The inline figure and the `{{fig:id}}` links are all a phone needs.
- **Print**: nothing to do. The panel is already hidden, and the article never contains the marker.
- **The slides window**: nothing, as for reader's pins.

### 4.5 Alternatives rejected

- **A region of its own between the slide and the pin board.** Three stacked regions need two row dividers and leave each about 200px at 1280 by 765.
- **Replacing the reader's board while the passage is read.** The reader's own pins would vanish without being unpinned.
- **Showing section pins only when the panel is already open.** With Slides off the feature would silently do nothing, which is not "automatic". (This is the one real choice left to the user, section 12.)
- **Floating the figure in the right margin.** Cards are 980px wide; there is no margin a diagram fits in.

## 5. Themes

Nothing new to draw the picture: the pane uses `.pin-stage.fig-paper`, `diagramUrl(id, tone)` and `markTone`, so it follows Light, Paper, Dark and Night and the Diagram style row exactly as the inline figure and the reader's pins do (same `src`, same `data-tone`). The new marks (the dot, the tag, the tab's state, the two icon buttons) use only `--accent`, `--accent-soft`, `--text-muted`, `--border` and `--surface-2`. No new colour, no new token.

## 6. Accessibility and keys

- The board keeps `aria-label="Pinned diagrams"`. The section pin's tab is a `tab` like the others (One view); its accessible name is "Fig 23, for this passage" (the visible text first). The tag "For this passage" in the head is real text.
- Buttons: "Keep Figure 23 pinned", "Hide Figure 23 for this passage"; the existing three keep their names. Every name contains the figure number.
- **Nothing is announced when a section pin comes or goes.** A screen reader user moves by reading order, and the inline figure is in that order with its caption and note; a status message on every scroll would be noise. Hide, Keep, the first time line and the 8 pin limit use the existing `role="status"` lines.
- **Focus is never moved** by the tracker. While keyboard focus is inside the section pin's pane, or a pointer is pressed in it, the pane does not leave; it leaves when focus does.
- ⌥⇧P (focus into the panel) lands on the tab in front, as today.

| Keys | Action |
| :- | :- |
| ⌥H (single key `h`) | Hide the diagram beside this passage, or show it again |
| ⌥D (single key `d`) | Unchanged when a figure is on screen. With none on screen and a section pin shown: keep it pinned |
| ⌥⇧[ ⌥⇧] | Step through the tabs, the section pin included |
| ⌥⇧A, ⌥⇧O | As today (One or All; open the pane in front large) |

`H` is free in `lib/shortcuts.ts` (`SINGLE` and `WITH_ALT`), is not a dead key on a Mac layout, and is matched on `event.code` like the others. Messages of ⌥H when it has nothing to do: "No diagram goes with this passage", or with the switch off "Diagrams beside the text are off. Aa turns them on". The Help sheet gets one row in "Pinned diagrams" (only on a page that has stretches): "Hide or show the diagram beside this passage", and the ⌥D row reads "Pin or unpin the diagram you are reading, or keep the one beside the passage".

## 7. Checker rules

A new family, FP (figure pins), beside the slide rules S1 to S10. The rules live in a new `scripts/pin-markers.ts` (pure: text in, problems out) with `scripts/pin-markers.check.ts`; `scripts/check-content.ts` calls it for every part file and prints its lines with the rule id at the end, as it does for the slide rules. All FP rules are dormant in a project with no `{pin:`.

| Rule | What | Level |
| :- | :- | :- |
| FP1 | Marker grammar and placement: the body is one diagram id or `none`, no spaces, lower case; at most one per line; on a heading it stands after `{slides:...}` and before `{#id}`; alone it has the line to itself with a blank line before and after. Not on a `#` heading, a directive opener, inside a directive body, a list, a table, a paragraph, a code fence or display math; not between a figure and its note or a question and its solution; not directly above a heading or `:::terms`. | error |
| FP2 | The id is not the id of a `:::diagram` in this project. | error |
| FP3 | Empty stretch: no block is pinned (the marker is followed at once by a heading or another pin marker, or the figure is the last block of its own stretch). | error |
| FP4 | Forward pin: the figure's `:::diagram` comes after the end of the stretch (in a later section, or a later part file in the order of `config.parts`). | error |
| FP5 | A stretch with fewer than 3 pinned blocks and under 120 words: too short to hold a figure beside. | warning |
| FP6 | A stretch whose figure lies outside it does not name the figure (`{{fig:id}}` or `](#fig:id)`) in its first three blocks. | warning |
| FP7 | More than 8 stretches in one part file, or one stretch of more than 30 top level blocks. | warning |
| FP8 | A marker that changes nothing: `{pin:none}` where no figure is in force, or the id that is already in force. | warning |

Notes for the implementer:

- FP1 is found on the raw lines (as S1 is). FP2 to FP8 run on the parsed blocks (`parseMarkdown` carries `pin` on blocks) and on `buildPinStretches` (section 9), and take their line numbers from the raw scan (the n-th marker of the scan is the n-th block that carries a `pin`). When a file has an FP1 error its other FP rules are skipped.
- Rule P1 is not applied to the id in a marker (a reference). The existing rules for figures (each id used once, every SVG used, a note after every figure) are untouched: a pin never stands in for a `:::diagram`.
- `scripts/slide-audit.ts` and `scripts/explain-checks.ts` scan raw lines and know nothing of pin markers. Both read their text through `withoutPinMarkers(text)` (new, in `src/lib/parser.ts`): a lone marker line becomes an empty line and a marker on a heading is cut out, code fences untouched, line count kept. Then S1, M1, M2, H1 and the block counts of S7 see exactly what they see today. `headingText` in `slide-audit.ts` is covered by the same call.
- `check-content.ts` header comment gains a paragraph for FP1 to FP8; `skill/references/MECHANICAL_CHECKS.md` gains the table (section 10.4).

## 8. Writer guidance

Text to add, verbatim, in section 10. In short: a writer pins a figure when a passage keeps reading it (a numerical or a trace worked against it, several paragraphs or a question that name its parts after it has scrolled away, a later section that reads it again), and does not pin a figure that is read once, a passage that fits on a screen with its figure, or a figure that merely looks important. The cover test decides: cover the pinned figure, read the passage, and remove the marker if you never wanted to look across.

## 9. Implementation

### 9.1 Data model

`src/lib/parser.ts` (must stay free of imports; the checker loads it):

```ts
export type PinMark = string; // a diagram id; '' means none

export function parsePinBody(body: string): PinMark | null;      // 'none' gives '', an id gives the id, anything else null
export function pinMarkerLine(line: string): { pin: PinMark | null } | null;  // a line that holds only a marker
export function takePin(text: string): [string, PinMark | undefined];        // cut every pin marker out of a line
export function withoutPinMarkers(src: string): string;          // for the scripts, see section 7

// Block gains:  pin?: PinMark   (a marker starts at this block: on the heading line, or alone above it)

export interface PinItem {
  id: string;            // DOM id of the element
  secId: string;         // the chapter intro or section it lies in
  shown: boolean;        // has an element in the reading flow
  level?: 1 | 2 | 3;     // a heading of that level (the group's own heading, or a ### block)
  pin?: PinMark;         // a marker starts here
  fig?: string;          // this item is the :::diagram with this id
}

export interface PinStretch {
  i: number;             // index in the list
  fig: string;           // diagram id
  first: string;         // DOM id of the first pinned element
  last: string;          // DOM id of the last pinned element
  ids: string[];         // every pinned element, in order
  secId: string;
  chain: number;         // index of the first stretch of its chain
  own: boolean;          // the figure is drawn inside the marker's stretch
}

export function buildPinStretches(
  items: PinItem[],
  known?: (fig: string) => boolean,
): { stretches: PinStretch[]; stretchOf: Record<string, number>; unknown: string[]; forward: { fig: string; at: string }[]; empty: string[] };
```

`buildPinStretches`, per group (a chapter intro or a section), in document order:

```text
sec = sub = lone = undefined
for each item of the group:
  the group's own heading:  sec = (level 2 ? item.pin : undefined)     a marker on '#' is ignored
  a '###' heading:          sub = item.pin; lone = undefined
  any other item:           if item.pin !== undefined then lone = item.pin
  eff = lone ?? sub ?? sec                                             '' is none and does override
  pinned = eff is a known figure AND position(figure eff) < position(item) AND item.shown
```

Consecutive pinned items with the same figure in one group form a stretch (an item that is not shown does not break it; a shown item that is not pinned does). A stretch continues the chain of the one before it when both have the same figure and its first item is the next shown item after the other's last. Positions are indexes over all items of the page, so "before" works across sections and part files. An unknown id is treated as no marker and listed in `unknown`; a marker that pins nothing is listed in `forward` (its figure comes later) or `empty`.

In `parseRaw`: a lone pin line is taken before the paragraph rule, as the slide marker line is, and attached to the next block; `isBlockStart` knows it; inside a directive body it is dropped. On a heading the order is `takeSlides`, `takePin`, `takeAnchor`. `resolveDirectives` carries `pin` as it carries `sl` (the marker above a `:::diagram` or `:::question` belongs to the pair).

`src/lib/content.ts`: `Section` gains `pin?: PinMark`; the items are built from `GROUPS` beside `slideItems`; exports `PIN_STRETCHES`, `STRETCH_OF_BLOCK` and `HAS_PIN_STRETCHES`; unknown, forward and empty markers are `warnOnce` lines (the checker stops them before a publish).

### 9.2 The tracker and its store

`src/lib/sectionPinsCore.ts` (pure, no imports): the constants `BAND` 24, `FAST` 2400, `DWELL` 180, `IDLE` 120, `REST_PANEL` 250, `SELF_HOLD` 400, `SEEN_ON` 0.85, `SEEN_OFF` 0.6, `MIN_WIDTH` 1024; `stretchAt(line, extents)`, `decide(committed, line, extents, fresh)` (3.2), `seenNext(prev, f)` (3.4), `shownFig(...)` (3.5). `sectionPinsCore.check.ts` tests each rule of 3.2, 3.4 and 3.5.

`src/lib/sectionPins.ts`:

```ts
export interface SectionPinState {
  stretch: number;   // committed stretch, -1 for none
  fig: string;       // its figure, '' for none
  shown: string;     // the figure in the panel now, '' for none
  front: boolean;    // the section pin is the pane in front (false after the reader picked another tab)
  hidden: boolean;   // the committed stretch's chain is hidden
  leaving: string;   // a pane fading out, for 120ms
  instant: boolean;  // the last change must not animate (load, back in Notes)
}
export const sectionPin: Store<SectionPinState>;

export function keepSectionPin(): void;            // Keep and Option D
export function hideSectionPin(): void;            // Hide and Option H
export function toggleSectionPinHidden(): void;    // Option H
export function setSectionFront(front: boolean): void;
export function sectionPaneState(fig: string): { note: boolean; fill: boolean };   // Explanation and Fill height of the pane, session only
export function patchSectionPane(fig: string, patch: Partial<{ note: boolean; fill: boolean }>): void;
export function noteJump(): void;                  // called from slideSync.markJump
export function useSectionPins(): void;            // mounted once in App, after useSlideSync
```

It imports `pins.ts`, `content.ts`, `store.ts`, `units.ts`, `jump.ts`, `anchor.ts`, `scrollspy.ts` (for `SPY_LINE`), `panelHint.ts` and the core. It does not import `slideSync.ts` or `panel.ts` (they import it). The tracker is modelled on `installSlideTracker` and is deliberately a separate, small copy: stretches are sparse where slide runs tile the page, and the mature slide tracker stays untouched. It is not installed when `PIN_STRETCHES` is empty. It subscribes to the `pins` store for two things: a figure that becomes or stops being a reader's pin changes which pane carries the dot, and a reader's Unpin of the passage's own figure hides the passage (4.3), so `lib/pins.ts` needs no import from here. A debug probe `window.__sectionPinsProbe()` returns the state, the stretches (figure, first and last id, chain) and the current extents, for the browser checks.

### 9.3 Work breakdown, in order

Each step leaves the app building and the existing checks green.

1. **Parser and stretches.** `src/lib/parser.ts` (9.1). New `scripts/test-pin-markers.ts` with `scripts/fixtures/pin-markers.md`, in the style of `test-slide-markers.ts`: grammar, placement, the three scopes, nesting, `none`, own figure, forward, chains, `withoutPinMarkers` keeping line numbers, and the existing slide marker tests still passing on a file that has both markers.
2. **Checker.** `scripts/pin-markers.ts`, `scripts/pin-markers.check.ts` (one case per rule FP1 to FP8, and a clean file); `scripts/check-content.ts` calls it; `scripts/slide-audit.ts` and `scripts/explain-checks.ts` read through `withoutPinMarkers`; `scripts/publish.ts` runs the two new test files with the others and prints the section pin line of `--qa-facts` (9.4).
3. **Content model.** `src/lib/content.ts` (9.1).
4. **Core and settings.** `src/lib/sectionPinsCore.ts` and its check; `src/lib/store.ts`: `Settings.secPins` (default true, read as `saved.secPins !== false`) and `secPinsHint`, both added to `SHARED_SETTINGS`.
5. **Tracker.** `src/lib/sectionPins.ts`; `src/App.tsx` mounts `useSectionPins()`; `src/lib/slideSync.ts`: `markJump` also calls `noteJump`, and `wide()` in `installSlidesMotion` counts a shown section pin (skipping the motion when `instant` is set).
6. **Panel.** `src/lib/panel.ts`: `pinsIn` as in 4.2, a subscription to `sectionPin` that calls `keepPlace()` before a change that opens or closes the panel and then `relayout(false, true)`, as the pins subscription does.
7. **Board.** `src/components/PinShelf.tsx`: the list of panes is the reader's pins plus the section pin (4.1); the front pane; the tab's dot and name; the tag; Keep and Hide in place of Unpin; `pin-out`; the board's key listener and `setAllNeed` count the section pin; Unpin all and the Undo chip act on the reader's pins only. `src/styles/pins.css`: `.pin-tab[data-auto]`, `.pin-tag`, `.pin-pane[data-auto]`, `@keyframes pin-out`, reduced motion. `src/components/Icons.tsx` if a close icon is missing.
8. **Messages.** `src/lib/panelHint.ts`: a line `hidden` with its Show button, drawn by `BoardHint` (board present) and `PanelFoot` in `src/components/SidePanel.tsx` (no board), with the top bar fallback of 4.3.
9. **Controls.** `src/components/Chrome.tsx` (the Aa row), `src/lib/shortcuts.ts` (⌥H and `h`; ⌥D falling through to `keepSectionPin` when `figureOnLine()` is null and a section pin is shown), `src/components/Help.tsx` (6).
10. **Docs** (section 10) and `skill/template/README.md` (the two new test files in "Regression checks").
11. **Fixture and browser checks** (9.5 and section 11).

Files not touched: `lib/pins.ts` (its storage format and every action stay as they are), `lib/pinFit.ts`, `lib/panelLayout.ts`, `SlideRail.tsx`, `SlideWindow.tsx`, `Figure.tsx`, `Render.tsx`.

### 9.4 `--qa-facts`

One more line, computed with `buildPinStretches` from the part files:

```text
qa    section pins: 11 stretches. <ownpin> fx-a under #fx-own (figure in its own section); <farpin> fx-a under #fx-far (figure from an earlier section); <adjpins> #fx-adj-1 (fx-c) then #fx-adj-2 (fx-d); <chain> #fx-chain-1 and #fx-chain-2 (fx-c); other part: fx-a under #fy-cross
```

or `qa    section pins: none (checks 97 to 120 run on the section pin fixture, or are not applicable)`.

### 9.5 Test content: the section pin fixture

The published notes are not edited, so the feature is built and checked on a scratch project. Its sources are kept in the template so any later tester can rebuild it: `scripts/fixtures/section-pins/` holds `part1.md`, `part2.md`, `part1.tex`, `part2.tex`, `deck.tex`, `notes.json`, a `README.md` with the exact commands, and `bad-markers.md` for the checker. Nothing is installed: the deck is made with the `pdflatex` the diagrams already need.

1. **Decks.** `deck.tex` gives two PDFs in `/tmp/secpins-deck/`: `L1.pdf`, 10 pages at 16:9, and `L2.pdf`, 4 pages at 4:3, each page a large slide number and a title line (so a wrong slide is seen at once).
2. **Project.** `node skill/scripts/new-project.ts --subject "Section pin fixture" --out /tmp/secpins-fixture --lecture "L1|Pins|/tmp/secpins-deck/L1.pdf|16:9" --lecture "L2|Pins across parts|/tmp/secpins-deck/L2.pdf|4:3" --prefixes fx-,fy- --id secpins --storage-prefix secpinsfix --tmp-prefix secpinsfix --output-dir /tmp/secpins-out --html SecPins_Fixture.html --build-slides`. Then copy the fixture's part and tex files in, set `checks.explain: 'warn'` in its `notes.config.ts` (the filler text is not written to the explanation standard), run `tex/build-part.sh` and `python3 -I tex/extract_diagrams.py` for both parts, and build with `node web-app/scripts/publish.ts --dry-run --serve-copy /tmp/secpins-qa`. The storage prefix is its own, so a test tab never touches a real subject's pins.
3. **Diagrams** (TikZ, preamble colours only): `fx-a` near square (a block diagram, about 320 by 290pt), `fx-b` and `fx-c` ordinary (about 400 by 160pt), `fx-d` and `fx-e` ordinary with a strong hue each (so a swap is seen at a glance), `fx-w` a wide strip (aspect 3 or more, for Fill height), `fx-t` tall (aspect under 0.8), `fy-a` and `fy-b` in part 2. Nine or more figures in all, so the fixture also serves the pin limit checks (36 to 47) of a small project.
4. **Sections of `part1.md`**, each long enough to scroll (the paragraphs are plain numbered filler of 60 to 90 words, so the tester can name the block on the reading line):

| Heading id | Content | Exercises |
| :- | :- | :- |
| `fx-gallery` | `fx-c`, `fx-d`, `fx-e`, `fx-t` with notes, no marker | Figures that later sections pin from afar; the "no marker" state |
| `fx-own` | `## ... {pin:fx-a}`, two paragraphs, `fx-a`, then ten paragraphs | Heading form with its own figure: nothing above the figure, hand over, leave at the section end |
| `fx-lone` | `fx-b`, a lone `{pin:fx-b}`, four paragraphs, `{pin:none}`, four paragraphs | Lone form and an early end |
| `fx-far` | `## ... {pin:fx-a}`, first paragraph names `{{fig:fx-a}}`, eight paragraphs | A figure from an earlier section; the panel opening with Slides off |
| `fx-adj-1`, `fx-adj-2` | two `###` in a row, `{pin:fx-c}` and `{pin:fx-d}` | A swap with no moment of "none" |
| `fx-nest` | `## ... {pin:fx-a}` with `### fx-nest-1` (no marker), `### fx-nest-2 {pin:fx-e}`, `### fx-nest-3 {pin:none}`, `### fx-nest-4` (no marker) | Innermost wins, `none`, the outer pin applying again |
| `fx-chain-1`, `fx-chain-2` | two `##` in a row, both `{pin:fx-c}` | A chain: no break at the boundary, Hide holds across it |
| `fx-short` | a lone `{pin:fx-d}` above one short paragraph | A stretch shorter than the bands (FP5 warns; the page must not flicker) |
| `fx-num` | `fx-w`, then `{pin:fx-w}` above a `:::steps` card, a `:::question` and its long `:::solution` | A numerical worked against one figure; a wide strip; a solution closed and open |
| `fx-rev` | `## Quick Revision ... {slides:none}` with one recap | The page end without a stretch |

`part2.md` (lecture L2): `fy-cross` with `{pin:fx-a}` (a figure of another part and lecture: the pane's chip reads L1), `fy-a` and `fy-b` plain, and `fy-last`, a stretch that is the last content of the page (the page bottom rule of 3.1).

5. **`bad-markers.md`** (read by `pin-markers.check.ts`, never built): an unknown id; a marker on `#`; on a directive opener; inside a body, a list and a paragraph; between a figure and its note; directly above a heading; a comma list; spaces and upper case; a marker followed at once by a heading (FP3); a figure that comes later (FP4); a two line stretch (FP5); a far figure never named (FP6); `{pin:none}` with nothing in force and a repeated id (FP8). Each line is annotated with the rule it must raise.

## 10. Text for the skill's documents

### 10.1 `skill/references/CONTENT_FORMAT.md`

In the ground truth table, the `parser.ts` row gains "pin marker parsing" and a row is added: `web-app/scripts/pin-markers.ts`, "Pin marker grammar, placement and stretches (rules FP1 to FP8)".

At the end of section 4, after the sentence about `{slides:...}` in running text: "The same holds for a `{pin:...}` marker (section 8.8, FP1)."

At the end of the list in section 7.5: "To keep a figure in the side panel beside a passage that keeps reading it, see section 8.8. The `:::diagram` block is always written, pinned or not."

New subsection after 8.7:

> ### 8.8 Pin markers: a figure kept beside a stretch of text
>
> A pin marker asks the page to hold one figure in the side panel while the reader goes through a stretch of text, and to let it go when the stretch ends. When to use one is set by spec section 9; this section says what is legal.
>
> ```text
> {pin:p2-demand-shift}     keep that figure beside this stretch
> {pin:none}                no figure beside this stretch
> ```
>
> - The body is the id of one `:::diagram` of this project (any part file; the file's prefix rule P1 does not apply to it), or `none`. No spaces, one id.
> - **On a `##` or `###` heading**, after the slide marker and before the id: `### Reading the Shift {slides:L2-9} {pin:p2-demand-shift} {#p2-shift-read}`. The stretch is that heading's section: a `##` runs to the next `##` or `#`, a `###` to the next heading.
> - **On a line of its own**, with a blank line before and after, between two top level blocks. The stretch runs from the next block to the next heading or the next lone pin marker.
> - The innermost marker decides (a lone marker over a `###` over a `##`), and when its stretch ends the one around it applies again. `{pin:none}` ends a pin early or keeps one subsection of a pinned section free.
> - A figure is never pinned at or above its own place: when the figure is drawn inside the stretch, only the blocks after it are pinned. A figure drawn after the whole stretch is an error.
> - Never on a `#` heading, a directive opener, inside a directive body, a list, a table, a paragraph, a code fence or display math, between a figure and its note or a question and its solution, directly above a heading, or directly above `:::terms`.
> - The marker draws nothing. The figure stays in the text at its `:::diagram`, and the page shows the pinned copy only on a wide window, only while the inline one is off screen, and only if the reader has not switched "Diagrams beside the text" off. Write the passage so it reads the same without it.
>
> | Rule | What | Level |
> | :- | :- | :- |
> | FP1 | Marker grammar and placement | error |
> | FP2 | The id is not a `:::diagram` of this project | error |
> | FP3 | Empty stretch: no block is pinned | error |
> | FP4 | The figure comes after the end of the stretch | error |
> | FP5 | A stretch with fewer than 3 pinned blocks and under 120 words | warning |
> | FP6 | A stretch whose figure lies outside it does not name the figure with `{{fig:id}}` in its first three blocks | warning |
> | FP7 | More than 8 stretches in one part file, or a stretch of more than 30 top level blocks | warning |
> | FP8 | A marker that changes nothing (`{pin:none}` with no pin in force, or the id already in force) | warning |

In section 17, one row: "Pin marker | a diagram id or `none` | no (a reference) | | heading lines and lone lines (8.8)". In section 18, one bullet: "Pin marker rules FP1 to FP8 (section 8.8)."

### 10.2 `skill/references/EXPLANATION_SPEC.md`, section 9

New paragraph block after "**Placing a figure.**" and before "**The figure note**":

> **Keeping a figure beside the text** (`{pin:id}`, `CONTENT_FORMAT.md` section 8.8). The page can hold a figure in the side panel while the reader goes through the passage that reads it, so the reader does not scroll back to find it. Mark a passage this way when the reader has to look at the figure again and again while reading it:
>
> - a numerical, a trace or a walkthrough worked against one figure, where each step reads a path, a state or a value off it;
> - several paragraphs, or a question with its solution, that keep naming parts of one figure after it has scrolled away;
> - a later section that reads an earlier figure again. Its first paragraph names the figure with `{{fig:id}}` and says what to look at this time.
>
> Do not pin a figure that the text reads once and leaves, a passage that fits on one screen together with its figure, or a figure only because it looks important. The pin replaces nothing: the figure still sits where it is built or first read, with its sentence before it and its note after it, and the passage reads exactly as it would without the pin, because a reader on paper, on a phone or with the feature switched off sees only the inline figure. A passage keeps one figure beside it; when it needs two, pin the one its steps read from and link the other. End the pin where the text stops reading the figure.
>
> The test: cover the pinned figure and read the passage. If you never wanted to look across, remove the marker.

In section 12, step 8, after "does each block sit where the reader first needs it (section 3)?": "For each `{pin:}` marker, do the cover test of section 9 and check that the pin ends where the text stops reading the figure."

### 10.3 `skill/references/WRITER_BRIEF_TEMPLATE.md`

Section 5, a new bullet after the Quick Revision bullet:

> - A figure kept beside the text: where a passage keeps reading one figure (a numerical or a trace worked against it, or a later section that reads it again), mark the passage with `{pin:<diagram id>}` on its `##` or `###` heading, or on a line of its own above its first block (CONTENT_FORMAT section 8.8; when to pin is spec section 9). The figure stays where it is in the text. <<Passages the orchestrator already knows need one, by heading id and figure id, or "decide per section".>>

Section 11, item 2 becomes:

> 2. **Diagrams**: each id with its caption; say which ones you drew without seeing the slide picture clearly, so the note is checked against the drawing. Then each `{pin:}` marker: the figure, the heading or block it starts at, and where it ends.

### 10.4 `skill/references/MECHANICAL_CHECKS.md`

In the header list: "**New in v3.4 (section pins):** rules FP1 to FP8 in the section "Pin markers". They are format checks in `scripts/pin-markers.ts`, run by `check-content.ts`; FP5 to FP8 are warnings the writer answers in the hand-in."

A new section "### Pin markers" after "### Slides and figures", holding the table of section 7 of this spec with two more columns:

| Id | Catches | False-positive risk |
| :- | :- | :- |
| FP1 | A marker that the page would drop or misread | Very low |
| FP2 | A pin of a figure that was renamed or never drawn | None |
| FP3 | A marker left behind after its passage was moved | None |
| FP4 | A passage that reads a figure the reader has not reached | None |
| FP5 | A pin that flashes by | Medium: one long question with its solution is a single block; the 120 word floor lets it pass |
| FP6 | An earlier figure appearing beside a section that never says why | Low |
| FP7 | Pins used as decoration, and a pin left on long after the text moved on | Medium: a long trace may rightly run past 30 blocks; the writer says so in the hand-in |
| FP8 | A stray marker | Very low |

In "Left to the writer's reading on purpose", one bullet: "Whether a passage really keeps reading its pinned figure, and where it stops (section 9, the cover test)."

### 10.5 `skill/references/UI_DECISIONS.md`

A new section after A.4:

> ### A.5 Section pins (a figure the writer keeps beside a passage)
>
> The user asked that the writer of the notes can pin a diagram beside a part of the text: it shows on the right when the reader reaches that part and leaves when the reader scrolls past it, by itself. Template code in `lib/sectionPins.ts` (the tracker), `lib/sectionPinsCore.ts` (the rules), `lib/parser.ts` (`{pin:id}` markers and stretches) and `components/PinShelf.tsx` (the pane). Rules:
>
> 1. **A temporary pane of the pin board.** The section pin is the first tab of the board, marked with the dot of "Following your reading" and the tag "For this passage". It is never saved with the reader's pins and does not count toward the 8.
> 2. **The reading line decides**, the same line as the contents and the slide: in 24px inside the stretch, out 24px outside it, applied once the scrolling has slowed, and at once after a jump has landed.
> 3. **Never twice, never early.** No pinned copy while at least 85 percent of the inline figure is on screen (it comes back under 60 percent), and none above the figure's own place in the text.
> 4. **The panel opens for it** when Slides are off and nothing is pinned, and closes after it, only while the page is still (250ms), with the reading line kept within 2px. With the slide in the panel, the slide keeps its height and the figure takes the board.
> 5. **In front, but the reader's choice wins.** In One view it is shown while its passage is read; the reader's saved selection is not changed and returns when the passage ends; a tab the reader clicks holds until the next passage.
> 6. **Keep, Hide, and one switch.** Keep makes it a reader's pin (⌥D with no figure on screen). Hide removes it for this passage for the visit (⌥H, which also brings it back). "Diagrams beside the text" in the Aa panel, default on, shared across the parts of a course, turns the feature off.
> 7. **Not below 1024px, not in print, not in the slides window, not in Practice or Revise.** The inline figure is always in the text.
> 8. A page with no `{pin:` marker has no tracker, no Aa row and no Help row.

In A.2's "Kept as they are" line nothing changes. In section B, "Pinned diagrams" gains: "A figure the writer pinned beside a passage: section A.5."

### 10.6 `skill/SKILL.md`

Step 8, in the parenthesis after `publish.ts --qa-facts`: add "and the section pin facts (`<ownpin>`, `<farpin>`, `<adjpins>`, `<chain>`)". No other change: markers are content, placed by the writers under the brief.

## 11. Browser acceptance checks (for `skill/references/UI_ACCEPTANCE.md`)

Add to the "Known limits" paragraph: reduced motion cannot be switched on (116); a second window may not be openable (113); the window cannot always be set to an exact width (103, 104, 118: compute from the real `W`).

Add to "Project facts": the section pin line of `--qa-facts` (`<ownpin>`, `<farpin>`, `<adjpins>`, `<chain>`). A project with no stretch, or without one of the four, runs the checks that need it on the section pin fixture (`scripts/fixtures/section-pins/README.md`), served from its own folder and port, and says which build was used.

New group, after check 96:

**Section pins** (only when `--qa-facts` prints section pins, else on the section pin fixture. Clear `<prefix>:*` and, with a course, the two course keys before each check. Slides on, Focus on, 1440 wide, medium text unless a check says otherwise. "Section pane" is `.pin-pane[data-auto]`, "section tab" is `.pin-tab[data-auto]`, "inline figure" is `#fig-<id> .fig-paper`. `sp = () => window.__sectionPinsProbe()` gives the tracker's state and the extents of every stretch. "Stop" means no scrolling for one second. Move with `window.scrollBy` or the keyboard, since the extension's click scrolls the page by itself.)

97. **No marker, nothing new.** On a build of a project without `{pin:` (an earlier project built from this template version): the Aa panel has no "Diagrams beside the text" row, the Help sheet has no ⌥H row, `sp().stretches` is empty, and check 1 holds.
98. **Enter, with the figure in its own section.** Go to the heading of `<ownpin>`. With the inline figure fully on screen there is no section pane and no `.sp-div-row`. Scroll down until the inline figure is wholly above the top bar and stop: within half a second a section pane shows that figure; its head reads the lecture, "Figure N" and "For this passage"; the row divider is there and the slide region is `rowLayout(...).slideH` tall; the block on the reading line is within 2px of where it was; `localStorage['<prefix>:pins']` is as before (null on a clean start).
99. **Leave.** Scroll on until the next heading is 30px above the reading line (35 percent of the window height) and stop: the section pane and the row divider are gone and the foot is back. Scroll back 60px and stop: the pane returns.
100. **The band.** From outside `<farpin>`, place its heading 20px above the reading line and stop: no pane. 30px above: the pane. Back to 20px below the line: still the pane. 30px below: gone.
101. **A fast scroll shows nothing on the way.** From the top of the lecture, scroll 400px per animation frame for two seconds across at least three stretches, with a `MutationObserver` counting section panes added: none is added while it runs. After it stops, the pane of the place it stopped at (or none) shows within half a second.
102. **A jump shows only the landing.** From the top, go to a heading inside `<farpin>` by a contents link, then by a search result: the observer sees one pane added, the landing's, within a second. The Back chip returns and the pane goes.
103. **The panel opens for it.** Slides off, nothing pinned, Focus on. Scroll into `<farpin>` at a steady 600px per second without stopping: no `.side` exists while the page moves. Stop: the panel opens (`.app.has-side.has-pins`, no `has-slides`), 439 wide at 1440, the pane over its full height, `document.documentElement.scrollWidth <= W`, the reading block within 2px. Scroll out and stop: the panel closes and the rects of check 1 are back. With Focus off below 1512: the contents fold while it is open and return when it closes.
104. **No loop at a boundary.** At 1280, 1440 and 1680, Slides off: stop with the reading line 30px inside the start of `<farpin>` and watch `.side` for three seconds: it is added once and never removed. Stop 30px past its end: removed once, never added.
105. **Not twice.** In `<ownpin>`: while 85 percent or more of the inline figure's height is between the top bar and the window's bottom, no section pane exists. Scroll down until less than 60 percent is: the pane shows. Between the two values the state does not change, in either direction. Scroll up until 85 percent is visible again: the pane goes.
106. **With the reader's own pins.** Pin two other figures and select the first; note `<prefix>:pins`. Enter `<farpin>`: three tabs, the first is the section tab with a dot, its pane is shown, and the stored value is unchanged. Click the reader's second tab: its pane shows and stays while scrolling inside the stretch. Leave: the section tab goes and the reader's second tab is shown (stored `active` is that one). All view: the section pane is first and every picture is complete.
107. **The figure is already pinned.** Pin the figure of `<farpin>`, select another tab, enter the stretch: no extra tab; the figure's own tab has the dot and its pane is in front; stored `active` is unchanged. Leave: the reader's selected tab is in front again.
108. **Keep.** On the section pane press Keep (once with the button, once with ⌥D while no inline figure is on screen): the tab loses `data-auto`, storage holds `fig:<id>`, and the pane stays after the stretch ends. With eight pins: "All 8 pins are in use. Unpin one first", and the section pane stays.
109. **Hide.** Press Hide: the pane goes; with Slides on the panel reads "Figure N hidden for this passage" with a Show button for about 6 seconds, with Slides off the panel closes and the top bar names ⌥H. It stays hidden while scrolling inside the stretch and after leaving and coming back. Show, or ⌥H inside the stretch, brings it back. In `<chain>`: hidden in the first section, it stays hidden in the second. A reload shows it again.
110. **The switch.** Aa, "Diagrams beside the text", off: the section pane leaves at once and no stretch shows one; ⌥H says "Diagrams beside the text are off. Aa turns them on". `<prefix>:v1` holds `"secPins":false`, and with a course so does the `settings` section of `<course id>:course-prefs`, and another part of the course opens with the switch off. On again: the pane of the passage being read shows.
111. **Neighbours.** Slides off. Read from the first stretch of `<adjpins>` into the second and stop: the pane shows the second figure, and an observer on `.side` saw no removal in between.
112. **Nesting** (fixture, `#fx-nest`): in `fx-nest-1` the pane shows `fx-a`, in `fx-nest-2` `fx-e`, in `fx-nest-3` none, in `fx-nest-4` `fx-a` again.
113. **Other panel states.** With the slides in a separate window (⌥⇧L): entering a stretch opens the panel with "The slides are in their own window" on top and the pane under it; the slides window shows no pane. With the slide folded to its bar (pin a figure, fold, unpin): entering a stretch shows the slide as its 58px bar. In Practice and Revise there is no section pane; back in Notes inside a stretch it is there without a fade.
114. **First time.** From cleared storage, the first section pane comes with the line "This diagram goes with the passage you are reading. Aa, Diagrams beside the text turns it off." in the panel for about 6 seconds; a second stretch and a reload do not show it again.
115. **Themes.** In Light, Paper, Dark (Diagram style Dark, then Paper) and Night: the pane's image has the same `src` and `data-tone` as the inline figure; the dot and the tag are readable; switching theme shows no unfiltered frame.
116. **Motion.** The pane fades in over about 160ms (`pin-in`) and, when the panel stays open, out over about 120ms (`pin-out`); `?motion=debug` lists both; with `prefers-reduced-motion` both are instant.
117. **Keyboard and names.** Tab reaches Keep and Hide in the pane; their accessible names contain the figure number; the section tab's name is "Fig N, for this passage". `document.activeElement` is the same before and after a pane comes or goes. With focus on the pane's Keep button, scroll the notes out of the stretch with the wheel: the pane stays until focus leaves it. No `role="status"` element changes its text when a pane comes or goes by scrolling.
118. **Narrow, print, text.** At a window under 1024 wide: no section pane in any stretch and no row in the Aa panel. Print preview: no panel. `document.querySelector('.article').textContent.includes('{pin:')` is false, and a search for "pin:" finds nothing.
119. **Reload inside a stretch.** Slides off, stop inside `<farpin>`, reload: the block that was on the reading line is back within 2px, the panel is open with the pane, and no slide in motion ran (`document.getAnimations()` holds no `side-panel-slide` in the first frames).
120. **Cost.** Scroll the whole page once with the switch off and once with it on, with a Long Tasks observer: the run with it on has no task over 50ms that the other run lacks.

## 12. Decisions

Chosen, and built as written unless the user says otherwise:

1. One figure per stretch (2.3).
2. Hide lasts for the visit to the page, not across reloads (4.3).
3. Nothing below 1024px (4.4).
4. The section pin is on by default (4.3).

For the user, because both answers are defensible and the first changes what "automatic" means:

1. **With Slides off and nothing pinned, the side panel opens by itself when the reader stops inside a marked passage, and closes after it.** The notes column shifts each time, and below 1512px wide the contents fold while it is open. Chosen: yes, since otherwise the feature does nothing for a reader who keeps Slides off. The other answer: show section pins only while the panel is already open.
2. **When the reader has pins of their own, the passage's figure is shown in front of them** (their selection comes back when the passage ends). Chosen: yes. The other answer: add the tab but keep the reader's pane in front.
