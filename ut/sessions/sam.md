# Usability session: Sam Whitfield (persona 4), keyboard / screen-reader / low vision

Tasks: T1, T2, T4, T5. Method: web build at 390x844, driver output for roles/labels/focus, screenshots for focus ring and text size. Screenshots are in `/home/user/selah/ut/shots/sam/`. This is simulated assistive tech. Where I say PREDICT, only a real VoiceOver or TalkBack run on a phone can confirm it. Driver "focus" and "controls" show role, name and state, not what a screen reader would actually speak or whether it announces changes (live regions).

Calls used: about 38. The first session stopped early; this report covers the whole run. Not covered: Settings (larger text, dark theme), T3, T6, T7, T8, and Tab order in the library beyond the first few stops.

## Task traces

### T1 First run: start coloring something. Outcome: completed with difficulty (keyboard alone: FAILED; finished only by falling back to touch)

1. Library. Tab 1 = "Settings" (44x44), Tab 2 = "Today's drawing, Psalm 23, not started. Start" (one big button, label is a full sentence with state). OBSERVED. Focus ring is the browser default (`outline: auto`, dark), drawn as a black box in `k1.png`. Visible.
2. Enter on the card opens the drawing. Focus lands on nothing (`body`). OBSERVED. A screen-reader user gets no announcement that the screen changed; the screen title "Psalm 23" is not focused. PREDICT: VoiceOver stays silent or reads from the top.
3. Drawing screen Tab order, OBSERVED: Back to Library, Show me one number, Open dev menu, then the 71 color swatches one by one (each a `tab`, label like "Color 4, 2 areas left", selected state exposed), and only after all 71 swatches "Open passage" (reached fastest with Shift+Tab). "Fit to screen" appears only when zoomed.
4. The picture is a single `img` named "Psalm 23, 0 percent colored, color 4 selected, 2 areas left in this color". It is not focusable. Enter, Space and arrow keys do nothing to it. There is no keyboard way to choose an area, move between areas, or color one. OBSERVED (`kcolor.png`, controls output).
5. "Show me one number" via keyboard: it zooms the picture to an uncolored area, shades it grey and selects that color (`hint.png`). Nothing is announced. It does not color the area. So the hint helps find an area, but tapping is still needed.
6. Fallback to touch: tap the hint, tap the shaded number once ("That is a 70. Color 70 is selected, tap again to fill."), tap again to fill. The label then read "13 areas left in this color". Area colored (`c2.png`). This took me three tries because the zoom changed between steps.

Breakpoints: B1 no keyboard or screen-reader path to color any area (critical). B2 71 swatches are 71 tab stops. B3 no focus management on navigation.

### T2 Verses: read what you earned, go back to coloring. Outcome: completed with difficulty

1. I colored roughly 90 areas by touch, in four batches, using pinch-zoom and screenshots to aim. Numbers at fit-to-screen are about 8 to 10 px (`fit.png`, `z1.png`). With a low-vision user's magnification this is a lot of work; with default zoom I could not read most numbers.
2. Early on I opened the passage with the keyboard (Shift+Tab to "Open passage", Enter). The sheet opens and focus moves to its heading "Passage, Psalm 23". OBSERVED. Good. Content: "Reflect unlocks when you finish coloring." and "Color 44 more areas to unlock" (later "18", "3", counting down; this made the goal clear).
3. When I crossed the threshold the sheet opened by itself showing a "New" tag and "1 The LORD is my shepherd; I shall not want." in large serif type (`unlock.png`). That is readable at about 20 px. Verse text is real text in the page, so a screen reader can read it. OBSERVED text, PREDICT the speech.
4. Auto-open while I was tapping on the picture is an unannounced context change. PREDICT: a screen-reader user gets no cue; for a keyboard user focus did not appear to move (I used touch there, so not fully tested).
5. Back to coloring: "Keep coloring" button, or Escape. Escape did NOT close the sheet (OBSERVED, `sheet2` run). Keyboard inside the sheet was unreliable: Tab twice stayed on "Latest"; ArrowRight once moved to "Passage" but Enter or Space did not switch the tab (still `selected=false`); Tab past "Keep coloring" went to `body`, not back to the page. Enter on "Keep coloring" did not visibly close the sheet in my run (text stayed). I am not sure whether this is a real bug or my key timing, so I rate it as probable. I got back to coloring by touch.
6. Background content stays in the control list while the sheet is open (palette, hint, dev, back all listed). PREDICT: VoiceOver will read the picture and palette behind the sheet; it is not exposed as a modal.

Breakpoints: B4 sheet tab keys and Escape; B5 no modal semantics; B6 auto-open not announced; B7 progress text "0 percent colored" in the picture label lagged (it read 0 after my first area; it uses whole percent, fine at 3 percent and up).

### T4 Finish. Outcome: completed with difficulty (Dev menu used as allowed)

1. Dev menu opened by keyboard. Focus first lands on an unnamed full-screen element (`div ""`, 390x844), not on a button; Tab then reaches "Fill all but the last 5 areas". Escape closes it and returns focus to the "Open dev menu" button. OBSERVED. Return focus works. I did not judge the Dev menu further. Keyboard Enter on the fill button did not fill (my sequence may have hit the wrong button); I used touch.
2. At 98% the palette shrank to only the remaining colors (70, 71), labeled with areas left. Helpful. The picture label said "color 70 selected, 1 area left".
3. Finding the last areas: "Show me one number" zooms to a shaded area. The hint always picked one, I tapped it, repeated. Last areas were thin white strips in the sky, the hardest part of the picture to see (`last1.png`, `last3.png`). Five areas took about 6 driver calls because the hint changes zoom and I had to re-screenshot each time.
4. At 100% the screen showed a completion dialog and "Replaying your drawing. Tap the picture to skip." The replay can only be skipped by tapping the picture (no keyboard control seen). After reload the state is plain: header shows "100%", image label ends "complete", "Open completed drawing" button appears, the hint button is gone. OBSERVED.
5. During the replay the page text includes the status line, which is good for a screen reader, but focus was `body`. The completion dialog has "Close", "Watch replay", "Read the passage", "Save picture", "Share picture", "Print picture and passage". PREDICT: screen-reader user hears these labels; I did not see whether focus moves into the dialog because I screenshotted mid-animation.

Breakpoints: B8 last areas only found with the hint, no keyboard path anyway; B9 replay skip is touch-only; B10 dialog focus start is unnamed.

### T5 Reflect and share without the prayer. Outcome: completed (almost fully by keyboard, good)

1. Reopen passage (Tab x4 from top at 100%, Enter). Sheet shows "Set 6 of 6", verse 6, "Read the full passage". Focus goes to the heading again.
2. "Reflect" tab: I could not switch tabs by keyboard (see B4), used touch. Reflect shows "Observe" (labeled textarea, "All optional"), "Apply" and "Pray" with "Add a line" links. Their labels are distinct for a screen reader: "Add a line to Apply", "Add a line to Pray", with `expanded` state, then "Hide Pray line" when open. Sighted users see two identical "Add a line" links. Good for AT.
3. Typed my thought in Observe. Pressing Enter on "Add a line to Pray" opened the Pray field but focus stayed on the toggle button, so my typing went nowhere (field stayed empty). OBSERVED. Next Tab reached the Pray textarea. This is a miss for a keyboard or screen-reader user (PREDICT: VoiceOver user would not know a field appeared).
4. My text and the prayer persist across reloads (autosave), which I discovered when my Observe text doubled. Good for forgiveness, but there is no "saved" cue.
5. "Share my reflection" sits under the sticky "Done" button: only its top part is visible (`refl2.png`). Keyboard focus reaches it fine; touch tapping works only on the top strip. At larger text or zoom this will be worse.
6. Share sheet: focus goes to the heading "Share reflection". Switches "Observe: On", "Apply, Nothing written" (disabled), "Pray: Off", "Drawing: On". State is shown with a check mark plus "On"/"Off" text, not color alone. Prayers are off by default. Preview shows only "Psalm 23 (BSB) / Observe / my words" and "Your finished drawing is included as a picture." No prayer text. Goal met (`share2.png`).
7. Background controls still listed while the share sheet is open (same as B5).

## Issues

1. **No keyboard or screen-reader way to color an area.** Screen: drawing, the `img` canvas. Evidence: `img` is not focusable, Enter/Space/arrows do nothing, only touch colored areas (steps T1.4-6). WCAG 2.1.1 Keyboard (A), 4.1.2 Name/Role/Value (A). Also affects switch-control and voice-control users, people with motor tremor. Severity 4: a blind or keyboard-only user cannot play at all.
2. **Color swatches are 71 Tab stops, and "Open passage" is last.** Screen: drawing, palette. Evidence: Tab order list; Shift+Tab is the only quick way to the passage. WCAG 2.4.3 Focus Order (A), 2.4.1 Bypass Blocks (AA technique), heuristic efficiency. Affects keyboard, switch and screen-reader users. Severity 3: one tab stop (roving tabindex) with arrow keys would fix it.
3. **No focus movement or announcement when screens change.** Screen: library to drawing; completion. Evidence: `focus: body` after Enter on the card and after unlock. WCAG 2.4.3, 4.1.3 Status Messages (AA). Affects screen-reader users and low-vision magnifier users who lose their place. Severity 3.
4. **Hints, area-selected text, unlock and completion are visual only as far as I can tell.** "That is a 70..." appears as visible text and the label changes, but I cannot confirm a live region from this build. Evidence: text appears in page text; no focus event. WCAG 4.1.3. PREDICT: needs a real VoiceOver or TalkBack run. Severity 3.
5. **Sheet keyboard behavior is broken or inconsistent.** Screen: passage sheet. Evidence: Escape does not close it; tabs: Enter/Space did not select, Tab loops oddly; Tab past "Keep coloring" goes to `body`. WCAG 2.1.1, 2.1.2 (focus not trapped, but also not contained), ARIA tab pattern. Affects keyboard users. Severity 3. Caveat: possibly my key timing, retest.
6. **Sheets and dialogs are not modal.** Evidence: background buttons, picture and palette remain in the controls list while sheets and the Dev dialog are open. WCAG 4.1.2, 1.3.2 Meaningful Sequence. Affects screen-reader users (they will swipe into the hidden-from-sight picture). Severity 2.
7. **Dev dialog and likely sheets start focus on an unnamed full-screen element.** Evidence: `focus: div ""` 390x844. WCAG 2.4.3, 4.1.2. Severity 2 (Dev is test-only, but the same pattern may be used elsewhere).
8. **Tiny numbers at fit-to-screen.** Screen: drawing at default zoom. Evidence: `fit.png`, numbers about 8 to 10 px, many pale grey. WCAG 1.4.4 Resize Text and 1.4.11 contrast (non-text/small text). Affects low-vision users, older users like Ruth, anyone outdoors. Severity 3: pinch-zoom works and the hint zooms in, which helps, but a user must already know to zoom.
9. **Last areas are hard to find and hint changes the view.** Screen: drawing. Evidence: thin white sky strips; each hint re-zooms (`last1.png` to `last5.png`). Heuristic: visibility of system status, user control. Affects Marcus, Dana, anyone ending a drawing. Severity 2.
10. **"Share my reflection" is overlapped by the sticky "Done" button.** Screen: Reflect tab. Evidence: `refl2.png`, button box 761-805 vs Done 788-832. WCAG 1.4.10 Reflow / 2.5.8 Target Size (AA, partly hidden target); heuristic error prevention. Affects all touch users, worse with large text. Severity 3: the key share action is half hidden.
11. **Focus moves to the toggle, not the new field, after "Add a line".** Evidence: typing after Enter did nothing. WCAG 3.2.2 / 2.4.3. Affects keyboard and screen-reader users. Severity 2.
12. **Replay can only be skipped by tapping the picture.** Evidence: on-screen text "Tap the picture to skip." WCAG 2.1.1, 2.2.2 Pause, Stop, Hide (A). Affects keyboard users and people who dislike motion. Severity 2.
13. **Visible text vs accessible name mismatch (minor).** "Add a line" vs "Add a line to Apply": names contain the visible text, so this meets WCAG 2.5.3 Label in Name. Listed as a good point below, not an issue.
14. **Reflect state not saved visibly.** Text autosaves silently. Heuristic: visibility of status. Affects Ruth. Severity 1.

## Worked well

- All controls I met have names and sensible roles; state is exposed: tab `selected`, `Add a line to Pray` `expanded`, switches `checked`, disabled "Reflect, unlocks when you finish" with the reason in the name.
- Palette tabs say how many areas are left in each color; the picture label summarizes progress, selected color and areas left. This is a real drawing-state summary for a screen reader.
- Focus ring is visible (dark, default) on every focus stop I screenshotted.
- Information is not by color alone: swatches carry numbers; share switches have check marks and "On/Off" text; selected tab is underlined and filled.
- Opening the passage sheet and the share sheet moves focus to a heading; closing the Dev dialog returns focus to its opener.
- Palette trims to only remaining colors near the end; the unlock counter ("Color 18 more areas to unlock") is clear; verse text is large and readable.
- Prayer is off by default in sharing; preview shows exactly what will be sent, with no prayer text.
- Touch targets in headers and sheets are 44x44 or larger; "Hide passage" and "Close" are labeled.

## Top 3 fixes

1. Make the picture operable without pointing: a focusable canvas (or an ordered list of areas) with arrow keys or Next/Previous area, Enter to fill, and spoken area number, color and state, plus a "next uncolored area" action.
2. Make the palette one tab stop with arrow-key navigation, and move or announce focus on every screen and sheet change (focus the screen title or sheet heading, live-region status for hint, unlock and completion, modal semantics so the background is hidden).
3. Fix the sheets: working Escape, tab keys and Keep coloring return; move focus to a newly opened field; stop "Done" from covering "Share my reflection"; add a keyboard way to skip the replay; make numbers bigger by default or offer a text-size/zoom setting right on the drawing.
