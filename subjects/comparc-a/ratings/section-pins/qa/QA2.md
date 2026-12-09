# Section pins browser recheck

9 December 2026. Tested `SecPins_Fixture.html` in Helium through the extension with GPT-6.2 Sol. Verified SHA-256 `4243a10fd40a3cd13ab1042ebce59a2402b344c9e117198a09e8b0fe06a33197` with `shasum -a 256`. The main run used a 1440 by 900 CSS client viewport, a 52px top bar and a y=315 reading line. I cleared the prior fixture's saved pin through the UI and adjusted Focus and Slides through the toolbar. The extension did not expose raw localStorage, so I checked saved state through the controls.

## Failure and reproduction

**The Slides-off handover exceeds the 2px figure-group position tolerance in FIX1 step 3.** At 1440 by 900, turn Focus on and Slides off, remove saved pins, and open Own Figure (`#fx-own`). Scroll down to about 62% visible in `#fig-fx-a .fig-paper`, then wheel down 20px and stop. Compare the rect of `#b13` (`.fig-group`) after the wheel and before the board opens with the rect after it opens. Then scroll back up until about 83% of the capped figure is visible, wheel up 20px and stop. Take the same two rect readings at close. [Panel open](shots/qa2-105-slides-off-open.jpg) · [Panel closed](shots/qa2-105-slides-off-closed.jpg)

| Transition | Inline visible before and after layout | Figure-group top before and after layout | Top change | Reading line within figure group |
| --- | --- | --- | --- | --- |
| Open | 58.71% to 60.58% | -193.48px to -171.51px | +21.98px | 79.553% to 79.548% from top |
| Close | 86.62% to 84.63% | -24.51px to -39.98px | -15.48px | 55.512% to 55.537% from top |

The corresponding bottom edges moved -5.61px and +12.11px. I reproduced both shifts. The relative point within the group was preserved to within 0.03 percentage points. The panel opened and closed at the expected threshold crossings when scrolling stopped. There was no second transition in the three-second samples after either change.

## Plain h trace

**Not checked as an app shortcut.** On `SecPins_Fixture.html?keys=debug`, go to Far Figure, click the notes and press plain `h` through the Helium extension. With focus on `main#main`, `data-key-trace` and `data-key-action` stayed absent and Figure 5 stayed visible. In that same position, Option-H produced the following entry, set `data-key-action="secPin (Option)"` and hid the pane. A second Option-H restored it. The plain key did not reach the page in this extension input path. The read-only evaluator did not expose `KeyboardEvent` or `document.body.dispatchEvent`, so the synthetic event in FIX1 could not be run.

```text
keydown key="h" code=KeyH which=72 mods=A on=main#main
```

## Recheck results

| Check | Result | Browser observation |
| --- | --- | --- |
| 98. Enter | Pass | At 100% inline visibility, there was no temporary pane or row divider. When the inline image bottom reached y=49.95, Figure 5 was sampled in the pane after 251ms, with the L1 chip, For this passage, and the divider. The slide region measured 327.80px before and 328.00px after. A separate threshold crossing kept the figure group's rect identical before and after the pane appeared. Direct `rowLayout` and the raw pins key were unavailable. [Inline full](shots/qa2-98-inline-full.jpg) · [Inline gone](shots/qa2-98-inline-gone.jpg) |
| 99. Leave | Pass | At Lone Marker y=285.09, Figure 5 and the divider cleared and the 44px slide foot returned. A 60px wheel back put the heading at y=345.09 and restored the pane and divider. On the timed repeat the pane was present at the 208ms sample. [Leave](shots/qa2-99-leave.jpg) · [Return](shots/qa2-99-return.jpg) |
| 100. Band | Pass | In order, Far Figure at y=295.43 gave no pane, y=285.43 showed Figure 5, y=335.43 retained it, and y=345.43 cleared it. |
| 103. Slides off | Pass | During a wheel run of 100px per step, the sampled states had no side panel. At rest the panel was 439px wide and 848px high, `has-side has-pins` was present, `has-slides` was absent, and scroll width equaled the 1440px client width. In a dedicated entry, Block far-1 moved -0.06px on open. The panel closed when I wheeled out. With Focus off the contents folded while the panel was open and unfolded on close. [At rest](shots/qa2-103-slides-off.jpg) |
| 104. Boundary loop | Pass | At 1280, 1440 and 1680px, sampled `.side` every 200ms for three seconds at each stop. The panel opened once with the Far Figure heading at y=285 and closed once with the Neighbours heading at y=285, using the FIX1 reading of the end boundary. No reversal was sampled. [Past the end](shots/qa2-104-far-past-end.jpg) |
| 105. Inline thresholds | Pass with Slides on | At each 20px stop, Figure 5 stayed off through 60.76% on descent and appeared at 57.21%. On return it stayed through 48.18%, 69.44% and 83.61%, then cleared at 87.15%. Figure 6 in Lone Marker stayed off through 63.87%, appeared at 57.13%, stayed through 84.09% on return and cleared at 90.84%. Measured the inline image between y=52 and the bottom of the viewport. The separate Slides-off position result is above. [Down](shots/qa2-105-own-down.jpg) · [Up at 83.61%](shots/qa2-105-own-up.jpg) · [Up at 87.15%](shots/qa2-105-own-up-cleared.jpg) |
| 106. Reader pins | Pass in UI | With Figures 1 and 2 saved and Figure 1 selected, the temporary dotted Figure 5 tab appeared first and took the front. Selecting Figure 2 held through a wheel inside the section and after leaving. In All view the order was 5, 1, 2 and every image was within its pane. Serialized pins and stored `active` were unavailable. [Tabs](shots/qa2-106-reader-pins.jpg) · [All view](shots/qa2-106-all-view.jpg) |
| 108. Keep | Pass in UI | The button and Option-D converted Figure 5 to a saved tab without `data-auto`, and it stayed after leaving. The button focused Unpin Figure 5. With eight other figures saved, Keep showed `All 8 pins are in use. Unpin one first`, and the temporary pane stayed. The literal storage value was unavailable. [Keep](shots/qa2-108-keep.jpg) · [Limit](shots/qa2-108-eight-pin-limit.jpg) |
| 109. Hide | Pass | Slides on showed the Hide hint and Show at 5.15s and cleared it by 6.7s. The pane stayed hidden on leaving and returning. Show and Option-H each restored it. With Slides off, Hide closed the panel and the toast named Option-H. With saved pins, the hint appeared in the board and focus went to the selected saved tab. A hide in Chain One carried to Chain Two, and reload restored Figure 1. [Slides on](shots/qa2-109-slides-on-hide.jpg) · [Slides off](shots/qa2-109-slides-off-hide.jpg) · [Saved pin](shots/qa2-109-saved-pin-hide.jpg) |
| 111. Neighbours | Pass in samples | With Slides off, 18 samples in a steady wheel run from First Neighbour kept the 439px panel mounted. Figure 2 took the place of Figure 1 at the settled stop. The evaluator did not expose a live `MutationObserver`, so gaps between samples were unverified. [First](shots/qa2-111-first-neighbour.jpg) · [Second](shots/qa2-111-second-neighbour.jpg) |
| 112. Nesting | Pass | With each heading near y=285, the four subsections showed Figure 5 (`fx-a`), Figure 3 (`fx-e`), no temporary pane, then Figure 5 (`fx-a`). [Pin None](shots/qa2-112-pin-none.jpg) |
| 117. Accessible names and focus | Pass | Helium's accessibility tree read `Fig 5, for this passage` exactly. Tab reached `Keep Figure 5 pinned` and `Hide Figure 5 for this passage`. The pane held while Keep was focused and I wheeled out, then cleared when focus returned to Notes. Passive enter and leave kept focus on Main and the sampled status text empty. [Section tab](shots/qa2-117-section-tab.jpg) |
| 118. Narrow, text and search | Pass for sampled browser assertions | At 1023px client width, six sampled marked locations had no temporary pane and Aa had no Diagrams beside the text row. The `.article` text check for `{pin:` returned false with each lecture in view. Search returned `No matches for “pin:”`. Print preview was unverified. The browser print shortcut exposed no preview tab or preview controls through the extension. [Narrow](shots/qa2-118-narrow.jpg) · [Search](shots/qa2-118-no-search-results.jpg) |
| Cross Part and bottom | Pass | Cross Part in Lecture 2 displayed Figure 5 with its L1 chip. At `scrollY` 21764, equal to maximum scroll, Last Stretch (`#fy-last`) still showed Figure 9 with the L2 chip. [Bottom](shots/qa2-bottom-fy-last.jpg) |

## Student experience

**9/10.** On the way down through Own Figure, the pinned copy was ready when the inline drawing became hard to read. On the way up, the pinned copy stayed while most of the inline drawing returned, and cleared once I could read the inline drawing again. The overlap was visible near 84%, but I could follow the diagram without a gap. With Slides off the inline drawing visibly resized as the board opened and closed, even though I kept the same place within it. Keep and Hide are still easy to overlook beside the labelled controls.

The console recorded two connection errors with no app stack. I closed the fixture tab, reset the viewport override, and stopped the local server. App source and content were untouched.
