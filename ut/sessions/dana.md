# Dana Okafor (UX/UI designer) - usability session

Screenshots: /home/user/selah/ut/shots/dana/. Viewport 390x844. Marked OBSERVED (what the app did) or PREDICTED (what Dana would feel).
Not covered: finishing a drawing, Reflect/Share/Save screens (not in my tasks), text scaling, keyboard focus order beyond what showed in screenshots. I only saw the Psalm 23 drawing in depth and the Luke 2:8-14 drawing screen once.

## Task traces

### T1 First run: completed

1. Home opens (home_light.png). Big "Today's drawing" card with Psalm 23, "371 areas, about 15 minutes", a "Start" button. Clear single primary action. PREDICTED: Dana is happy, the hierarchy reads in 1 second.
2. Tap Start. Drawing screen (draw_dark_initial.png) with a numbered picture, a color tray (1..71) and a gold "Passage" button.
3. Look for what to do: small caption "Pick a color below, then tap its number on the picture. Pinch to zoom." sits under the canvas, low contrast, 12-13px. It disappeared after my first fill (colored1.png). OBSERVED. First-run only text, fine, but it is easy to miss.
4. Picture is shown fit-to-screen: numbers are about 8-10px, several faint grey (draw_dark_initial.png). I could not find color 1's areas. Tapped the magnifier icon ("Show me one number", label only exposed to assistive tech). It zoomed to a tiny "1" area (hint.png). PREDICTED: Dana would read the magnifier as "search", not "hint", and would only try it by accident.
5. Tapped a gray-shaded "2" region (color 2 already selected), it filled (colored1.png). Tapped a number of a non-selected color: the app switched to that color (tap_wrongcolor.png) and a second tap filled it. Nice, forgiving.
6. Kept going: sky gradient and meadow filled in (more.png, after_batch_view.png). Home card then showed "45 of 371 areas colored", 12%, button changed to "Continue" (sheet_light.png).
   Outcome: completed. Breakpoints: finding where to tap at fit-to-screen size; hint icon meaning; two taps to color a different color's area (first tap only selects).

### T2 Verses: completed with difficulty

1. First "Passage" tap at 3% (passage_dark.png): bottom sheet opens with three grey skeleton bars and "Color 32 more areas to unlock". Tabs Latest / Passage / Reflect, Reflect disabled.
2. Closed it, colored more, opened again at 5%: "Color 23 more". At 10%: "Color 5 more". At 11%: "Color 2 more". So the first verse cost 32 areas (about 12% of the drawing). PREDICTED: for an ADHD user used to quick rewards, 5+ minutes with no verse and no signal that one is coming is long. The countdown only exists if you open the sheet.
3. On the 32nd area the sheet opened by itself, with "New" badge and the text "1 The LORD is my shepherd; I shall not want." (unlock_b.png). OBSERVED: it hijacks the screen mid-stroke, after a tap I meant to be just a fill. PREDICTED: reward moment is good, but forced interruption plus a second tap risk (a following tap lands on the sheet).
4. Read it. Tapped "Keep coloring" and colored again (back_coloring step ran without error; home showed 45 areas after). Completed.
   Breakpoints: the long wait to the first verse; the countdown is hidden until you open the sheet; no on-canvas progress toward the next verse.

### T7 Comfort (dark): completed, easy

1. Unprompted I noticed the top-right sun icon on home. Expected it to be a theme toggle (it is the Settings button, label "Settings"). PREDICTED: Dana taps it hoping for theme, and finds Settings > Theme with Match system / Evensong Light / Evensong. OK but it took a wrong-metaphor guess.
2. Selected "Evensong": whole app turned dark navy with gold accents (settings_owndark.png, home_owndark.png). Emulated system dark with "Match system" gave the identical result (settings_sysdark.png, home_sysdark.png). Both paths work.
   Outcome: completed. Breakpoint: icon (sun) for Settings is misleading; the theme names "Evensong Light" / "Evensong" do not say light and dark. Dana would predict "Evensong" is the dark one only from the dark/light naming of the other.

### T8 Christmas: completed with difficulty

1. Home shows "New" row with 4 cards named only by scripture reference: 1 Samuel 17:45-47, Luke 2:8-14, Philippians 4:6-7, Psalm 139:13-16. No "Christmas" word anywhere, no search, no categories, no seasonal badge (home_light.png, text dump).
2. Dana scrolled the row (row_end.png), guessed that Luke 2 is the nativity story (shepherds and angels; PREDICTED: a non-Bible-literate friend would fail here), tapped it, and Luke 2:8-14 opened (luke_screen.png). The picture shows an angel and shepherds.
   Outcome: completed with difficulty (relies on knowing that Luke 2 is the Christmas story). Breakpoints: no theme/season labels; the horizontal row cuts off the 3rd card at the screen edge (works as a scroll hint but the row has no end indicator).

## Craft review

### Issues (severity 0-4)

1. **Settings icon is a sun** (Home, top-right, 44x44 at 326,12). Evidence: home_light.png, home_owndark.png. It looks like a brightness/theme control, but opens Settings. Heuristic: Match between system and real world, recognition over recall. Also affects Ruth, Sam (label is fine for screen readers, so mainly sighted). Severity 2: users find it but mislabel it first.

2. **Drawing is tiny at fit-to-screen, numbers 8-10px and some faint** (drawing screen, canvas). Evidence: draw_dark_initial.png, luke_screen.png (the 366px-wide art sits in a 654px-tall box with ~170px empty paper above and below). WCAG 1.4.3 / 1.4.4 and legibility; Heuristic: visibility. Affects Marcus, Ruth, Sam. Severity 3: the very first action, finding a number to tap, is hard. Fit-to-screen could be larger or start zoomed.

3. **Faint grey numbers in matching-shaded or small regions** (e.g. "63"/"46" at top of draw_dark_initial.png, lighter than the dark ones). Contrast looks well under 4.5:1 for some labels. PREDICTED, not measured. WCAG 1.4.3. Affects Ruth, Sam. Severity 2.

4. **First verse takes 32 areas with no signal** (Passage sheet, "Color 32 more areas to unlock"). Evidence: passage_dark.png (5% in), 23 more at 5%, 5 more at 10%. Heuristic: visibility of system status. Affects Marcus, Priya. Severity 3 for the core promise ("verses reach the person"): the ring on color chips shows color progress, not verse progress.

5. **Verse sheet opens by itself on unlock** (bottom sheet, unlock_b.png). Heuristic: user control and freedom. The sheet covers 60% of the screen right when the user is mid-rhythm. Also the next tap may land on the sheet. Affects Marcus, Priya. Severity 2 (a reward moment, but interrupts flow; the objective asked to avoid breaking the flow).

6. **Bottom sheet hierarchy is cluttered** (passage_dark.png, 3 pieces of help text: "Reflect unlocks when you finish coloring." under the tabs, "Swipe down or tap the arrow...", and a "Keep coloring" button; the Latest tab text is underlined like a link while others are not). Redundant: chevron, swipe hint and "Keep coloring" all do one thing. Reflect line sits tight against the tab row (about 6px) but the set stepper has about 20px, inconsistent spacing. Heuristic: aesthetic and minimalist design; consistency. Severity 2.

7. **Verse type and number**: verse number "1" is a 10px superscript beside 20px serif text (unlock_b.png). Reads fine but the number is too small to be a useful reference. Severity 1.

8. **Heading focus ring looks like a bug** (unlock_b.png: white rectangle around "Psalm 23" in the sheet after the auto-open). Heuristic: aesthetic; WCAG 2.4.7 is met, but focus moves programmatically and shows a ring to a touch user. Affects Sam positively (good focus move), but sighted touch users see it. Severity 1.

9. **"Dev" label in header** next to the search icon, low contrast. Test accelerator, not judged. Mentioned only as the 44px tap area it occupies.

10. **Magnifier icon means "show me one number"** (header at 294,4). Evidence: hint.png. A search glyph for a hint. Heuristic: match with real world. Affects Marcus (expects a lightbulb or "hint" word), Ruth. Severity 2.

11. **Small switch** (Settings, "Show matching areas" switch is 40x20 at 313,344), below 44x44 although the whole row is not tappable-sized in the controls list. WCAG 2.5.8 target size (24px minimum passes, 2.5.5 AAA does not). Severity 1.

12. **Color chips: adjacent chips of similar color look the same** (tray, chips 3, 4, 5 in draw_dark_initial.png are close pale greys/mauves). Number printed on the chip is the only difference. Heuristic: recognition. Severity 1. Chip ring progress is a good touch but a thin 2-3px arc that reads weakly.

13. **No Christmas/seasonal cue on Home** (T8). Evidence: home_light.png. Heuristic: recognition over recall; discoverability. Affects Priya (T8 is hers), Ruth. Severity 3 for T8.

14. **Dark theme: art stays bright cream paper** (home_owndark.png, draw_dark_initial.png). The brightest areas are the thumbnails and the canvas, which is what a user with a "too bright" screen complains about. PREDICTED: Dana accepts it for color accuracy, but wants a dimmer paper option. Severity 1.

15. **Home card progress bar changes width**: on the first-run card the bar ends at x=328 followed by "0%"; with progress the bar ends at x=323 (sheet_light.png) and "12%" is wider. Tiny layout shift, severity 0-1.

### Both themes

- Dark (settings_sysdark.png): contrast of text on navy is strong, the gold radio/switch accent is consistent with the gold "Start" and "Passage" buttons. The checked radio is gold in dark and navy in light, same component, consistent.
- The "Today's drawing" pill: gold text on dark gold-tinted fill in dark, brown on cream in light. Both readable, mid contrast.
- Secondary text ("Not started", "371 areas...") is ~12px mid-grey in both themes. Passable, small.
- Dark/light parity is good, no unthemed screen found.

### What worked well

- Single clear primary action on Home (Start / Continue) with a large thumbnail; Continue and "45 of 371 areas colored" state were right after the first session.
- Forgiving tap model: tapping a number of another color switches color, and the matching-area shading shows where to tap (colored1.png).
- Tap targets in navigation are 44x44 or bigger (Back, Settings, hint, fit, tabs 44px high).
- Theme choice works through both paths (system and in-app) and applies immediately.
- Beautiful reward feel as the sky gradient and meadow fill in; progress persists across reloads (more2.png).
- Verse text is in a readable serif at ~20px with a "New" badge.

## Top 3 fixes

1. Make the first verse arrive sooner and show verse progress on the canvas screen (a small "next verse in N areas" indicator outside the sheet), and do not auto-open the sheet; show a toast/badge on the Passage button instead.
2. Start the drawing zoomed so numbers are at least 14px, make number and shading contrast pass 4.5:1, and give the hint a lightbulb/"Hint" icon.
3. Label drawings with a theme/season (e.g. "Christmas" tag or categories) and change the Settings icon to a gear; rename themes to "Light" and "Dark".
