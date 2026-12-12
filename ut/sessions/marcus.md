# Session: Marcus Reyes (persona 2), Happy Color veteran

Screenshots: /home/user/selah/ut/shots/marcus/. OBSERVED = what the app did. PREDICT = what I expect Marcus to feel.
Caveat: the first session hit a usage limit. T1, T2, T4 were done on Psalm 23. T3 was done on 1 Samuel 17:45-47 (not Psalm 23) because Psalm 23 was already complete after T4, and I was not allowed to use Dev "Reset" outside T4.

## T1 First run: completed

1. "Home. Big Psalm 23 card, Start. Tap." (home.png). OBSERVED: straight into the drawing, no tutorial, no sign-up (draw1.png).
2. "Numbers are tiny at full view, but the palette shows 1 to 5. Color 1 is selected." Color 1 has few areas and its numbers are faint; I did not find a "1" quickly. PREDICT: Marcus taps colors by guess.
3. Picked color 2, tapped a "2" at (100,411). OBSERVED: it filled grey-purple (fill1.png). Second "2" filled with one tap (fill2.png). Palette ring on color 2 showed progress.
4. Tapped a "70" while color 2 was selected. OBSERVED: no wrong fill. The palette jumped to 70, the 70 areas were highlighted, and a hint said "That is a 70. Color 70 is selected, tap again to fill." (wrong.png). Costs one extra tap per color switch; Happy Color would simply ignore or auto-select. No mistaken fills occurred.
5. Double tap at (200,300). OBSERVED: no zoom; it selected color 56 and filled a thin 56 area (dbl.png). PREDICT: Marcus expects double tap = zoom, and gets an accidental fill instead.
6. Pinch 2.5x worked, pan by drag worked, a "Fit to screen" button appeared (pinch.png, pan.png). Good.
   Breakpoints: tiny hit targets at fit zoom; double tap does not zoom; faint low-contrast numbers on some areas (color 1 region numbers).

## T2 Verses: completed with difficulty

1. Saw a "Passage" button over the drawing, tapped it. OBSERVED: bottom sheet with Latest / Passage / Reflect tabs, skeleton lines and "Color 40 more areas to unlock" at 1% (pass1.png).
2. PREDICT: Marcus would find 40 areas a lot to find out what the button does, and would leave.
3. Colored on (about 40 areas, zoomed view, bunch of same-number areas). Progress 10%: sheet said "Color 7 more areas to unlock" (counts down, good).
4. At 12% opened the sheet again: "1 The LORD is my shepherd; I shall not want." (p3.png). Read it, "Keep coloring" button returns to the picture.
   Breakpoints: first verse costs about 47 fills, so the "reward" is far away; no sign on the drawing screen that a verse is close (I only saw the count by opening the sheet). A "New verses" dot appears on the Passage button later (t4a.png), which is a good cue.

## T4 Finish (Psalm 23, Dev fill used): completed

1. Dev > "Fill all but the last 5 areas". OBSERVED: 98%, picture almost complete, palette shrank to only colors 70 and 71 (t4a.png). Genre-standard and very helpful.
2. Marcus does not know where the last areas are. The picture at fit zoom shows two thin white strips in the sky (t4fit.png) but they are tiny.
3. Tapped "Show me one number" (magnifier, top right). OBSERVED: zooms to an unfilled area and highlights it grey with its number (h1.png, h4.png). Works well. Tap the highlight: it fills (color already selected).
4. Color 70 done: its palette bubble disappeared with no celebration or auto-advance to 71 that I noticed (f2.png shows only 71 left). I tapped "71" in the palette.
5. 71 had 4 areas; hint, tap, hint, tap. The last one sat at the right screen edge, partly cut off (h4.png), and needed the tap at x=340.
6. At 100%: the drawing replays itself (done1.png, "Replaying your drawing. Tap the picture to skip."), then a completion card appears: "Psalm 23 complete", Watch replay, Read the passage, Save, Share, Print (done2.png). Clear.
   Breakpoints: forced replay delay of several seconds before the card; PREDICT Marcus taps to skip. Hint finds one number at a time, no way to see all remaining spots at once (Happy Color's flashing hints are similar).

## T3 Interrupted: completed (on 1 Samuel, not Psalm 23)

1. After T4, new call opened "/" (home). OBSERVED: "Today's drawing" now 1 Samuel 17:45-47, Psalm 23 under "Completed" (t3home1.png).
2. Started 1 Samuel, colored 2 of 132 areas, left. Re-opened "/" : card says "2 of 132 areas colored", button "Continue", 1% bar (t3home2.png). Tapped Continue: same drawing, progress kept (t3back.png says 1 percent; palette "5 areas left" in color 1).
3. Minor: the home card title "1 Samuel 17:45-47" wraps to two lines, breaking after "17:45-" (t3home2.png).
   Breakpoints: none; resume is one tap. Did not test Psalm 23 mid-drawing resume or view/zoom restore beyond: OBSERVED that on reload the zoomed view of the drawing was kept in the Psalm session.

## Issues found

1. Double tap does not zoom, and fills instead

- Where: drawing canvas. Evidence: dbl.png, a 56 area filled after a double tap at (200,300).
- Heuristic: Consistency and standards (genre convention); error prevention. Also affects Ruth and anyone with imprecise taps.
- Severity 2: a surprise fill, easy to undo? (I saw no undo control).

2. Tapping a different number only selects the color and needs a second tap

- Where: canvas. Evidence: wrong.png, hint text "tap again to fill". Safe (no wrong fills, good for Ruth) but slower than genre; Marcus may think the tap was missed.
- Heuristic: Flexibility and efficiency. Severity 1.

3. First verse needs about 47 fills, and no visible progress cue on the drawing

- Where: Passage button and sheet. Evidence: pass1.png "Color 40 more areas to unlock". Objective 2 risk; affects Priya (short sessions), Dana.
- Heuristic: Visibility of system status. Severity 2: the reward is far and first look at the sheet shows only skeleton bars.

4. Tiny numbers and hit targets at fit zoom

- Where: canvas at first view. Evidence: draw1.png, dozens of numbers about 6 to 10 px. Affects Ruth, Sam (low vision), Dana.
- Heuristic: WCAG 1.4.4 resize, 2.5.8 target size (areas); Fitts. Severity 3: first minute is where users decide whether to stay.

5. Completion replay delays the finish card

- Where: after last fill. Evidence: done1.png replay then done2.png card. Skippable by tap (hint text shown). Affects Priya. Severity 1.

6. Hint finds one spot at a time; last area was partly cut at the screen edge

- Where: "Show me one number" (magnifier, no text label), h4.png. Hint worked and was the best feature for the end game. Icon-only. Severity 1.

7. No visible cue when a color is finished

- Where: palette. Evidence: color 70 bubble just vanished (f2.png). Marcus expects a pop or auto-advance. Severity 1.

8. Home title wraps at the hyphen

- Where: home hero card, t3home2.png. Polish; Dana. Severity 1.

9. No obvious undo for a mistaken fill (not seen in controls list)

- Evidence: controls lists on drawing screens show no undo button. Heuristic: User control and freedom. Affects Ruth. Severity 2.

## Worked well

- Zero friction start: Start goes straight to coloring (draw1.png).
- No wrong-color fills possible; clear wording "That is a 70. Color 70 is selected, tap again to fill."
- Palette shows only remaining colors and per-color progress ring (t4a.png).
- Pinch, pan and "Fit to screen" work.
- "Show me one number" zooms to and highlights an unfilled area: the best end game help seen.
- Verse unlock count, "New verses" dot, completion card with Save/Share/Print.
- Home Continue button with "2 of 132 areas colored" resumes in one tap.

## Top 3 fixes

1. Make the first view usable: larger numbers/targets or auto-zoom to the first color; make double tap zoom.
2. Show verse progress on the drawing (a small meter on the Passage button) and unlock the first verse sooner (about 10 areas).
3. Add a cue when a color completes (short pulse, auto-select next color) and an undo; skip the forced replay by default or shorten it.
