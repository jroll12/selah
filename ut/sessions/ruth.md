# Selah usability session: Ruth Albright (persona 3), tasks T1, T2, T4, T5

Predictive, simulated. "Observed" = what the build did (screenshot in /home/user/selah/ut/shots/ruth/). "Predict" = what Ruth would feel or do. No numbers are statistics. Caveats: the driver reloads the page on each call, so the bottom sheet always starts closed in each call (a harness effect, not judged). T2 was only partly earned by hand on Psalm 23 (11%, 44 areas); the verse I read was earned on 1 Samuel 17:45-47 after the Dev accelerator (T4 allows it). I did not see a distinct "you finished" message (see issue 4).

## T1 First run: completed with difficulty

1. "Selah, Today's drawing, Psalm 23, 371 areas, about 15 minutes, Start." Clear, one big button. I tap Start. (a1.png)
2. Drawing screen. I read "Pick a color below, then tap its number on the picture. Pinch to zoom." Color 1 is already selected, good. But the numbers are very small, hairline-thin and some are pale grey (b1.png). I cannot tell where the 1s are. I pinch to zoom, and find small "1" shapes at the bottom left (b2.png).
3. I tap slightly off (22,612) on a 1. A tiny dark dot appears (b3.png). Instruction text vanished at the same time. Progress still says 0%. Predict: "Did I do it? It is so small." The reward for the first tap is almost invisible.
4. I try the magnifier icon at top (labelled only "Show me one number" to assistive tech; visible icon has no words). It zooms to a "1" and highlights it grey (c1.png). Works, and I like it, but I only tried it because I was stuck. Predict: a retired non-gamer would not guess a magnifier means "find me a number".
5. I tap the highlighted 1: it fills dark brown (c2.png). Success.

Breakpoints: tiny first area with almost no feedback; small low-contrast numbers on the full-picture view; hint icon not self-explaining; helper sentence disappears after the first tap.

## T2 Verses: completed with difficulty (verse read; locked state also seen)

1. Psalm 23: the colored areas fill, progress went 0 to 1% to 11%. I did not notice any verse. I tap "Passage" (bottom right) because it is the only word that sounds like the Bible text.
2. Sheet opens: "Set 1 of 6 ... Color 40 more areas to unlock" over grey placeholder bars (e1.png). Clear and honest, but "40 more areas" is a lot of tapping for someone slow; after about 30 more hint taps it still said "Color 3 more areas to unlock" (i1.png), which is encouraging in itself. "Swipe down or tap the arrow to keep coloring" plus a "Keep coloring" button: clear, I would use the button.
3. In my hint loop, tapping a number when no color is selected did nothing and gave no message (k2/k3.png). The pulsing ring on the hinted number did not select the matching color; the tray was scrolled to the start with nothing highlighted. Predict: Ruth taps again several times, thinks the app is broken or she is doing it wrong.
4. Second drawing (1 Samuel, after Dev fill, 96%): a button "New verses" with a dot appears (n3.png). Predict: she notices; the dot and wording are clear. I tap it: "Set 2 of 3 [New]" and verse 46 in a large serif font, very readable (o1.png). "Set 2 of 3" is odd when she has not seen set 1; the arrows are small.
5. I tap "Keep coloring"; the button returns to plain "Passage" (p1/p2.png). Good, the flow returns to coloring.

Breakpoints: no "no color selected" feedback; hint does not select color; hard to know how many areas until the first verse; "Set 2 of 3" before set 1.

## T4 Finish: completed with difficulty (picked 1 Samuel 17:45-47, Dev fill used)

1. In the library I pick the drawing with the picture I like (David). The row of "New" cards is cut off at the right and I have to guess it scrolls; the 3rd card (Philippians) was only reachable by scrolling (l1.png).
2. Dev menu: "Fill all but the last 5 areas" (n2.png). 96%: only the number-29 strip of sky was left (n3.png).
3. I color 3 visible 29s, then one more (98%, 99%). The last area at 99% was a thin sliver at top left that I could not see; I had to use the magnifier, which zoomed in and showed "29" in a thin strip (r1.png). Predict: without the magnifier Ruth would be stuck at 99% with no idea where to look.
4. Last tap: 100% shows "Replaying your drawing. Tap the picture to skip." (s1.png). The driver's control list showed a card with "Watch replay, Read the passage, Save picture, Share picture, Print picture and passage" under the replay, but my screenshots after the replay show only the picture and a "New verses" button (t1.png). I did not see a clear "complete" message or those buttons on screen. Predict: Ruth would think "is it finished? what now?" The small download arrow appearing at top right is the only cue.

## T5 Reflect and share: completed (with some friction)

1. "New verses" opens Set 3 of 3 with a big button "Read the full passage" (u2.png). I read the whole passage under the "Passage" tab (w1.png). Good: clear, "Continue to Reflect" button.
2. Reflect tab: "Observe / All optional / What do you notice? Write as much or as little as you like." Reassuring for a worried user. Apply and Pray are collapsed with "Add a line" links; I did not know "Add a line" meant open a text box (it said so only in assistive label "Add a line to Apply").
3. I wrote text in Observe and typed into Apply: my first typing attempt (tap on the Apply row) did not land in the box; I had to tap into the opened field again. The Pray box sits below the fold under the "Done" button; "Share my reflection" is also half hidden behind "Done" until I scroll the sheet (x1.png, A1.png). Predict: she would not find Share without scrolling; its style is a plain text link, not a button.
4. Text stayed saved after reload (reassuring). I tap "Share my reflection": "Share reflection. Choose what goes in. Prayers stay private unless you turn them on." with toggles Observe On, Apply On, Pray Off, Drawing On and a preview with my words and no prayer (C1.png). This is exactly what she wants; the prayer line was not in the preview (B1 text).
5. Predict: she would double check Pray is really Off because "Off" is a light chip with dark outline, and the On chips are dark filled with a check; it is distinguishable but state relies on both fill and tiny sub-label.

Outcome: success (share preview shows her words, no prayer). I did not press the final "Share" button (system share sheet).

## Issues found

| #   | Title                                                                                                                             | Where                       | Evidence                                                     | Heuristic / WCAG                                                | Also affects                         | Sev                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------- | ------------------------------------ | ------------------------------- |
| 1   | Region numbers too small and pale to find at full view                                                                            | Drawing screen, picture     | b1.png: many numbers hairline and light grey; I had to pinch | WCAG 1.4.3/1.4.4; Nielsen 6 recognition                         | Sam (low vision), Marcus, anyone 40+ | 3: blocks starting without zoom |
| 2   | First-tap and ongoing coloring feedback is weak, progress rounds to 0%                                                            | Drawing, first colored area | b3.png tiny dot, "0%", helper text disappears                | Nielsen 1 visibility of status                                  | Priya, Dana                          | 2                               |
| 3   | Tapping a number with no color selected does nothing, no message; hint doesn't select matching color                              | Drawing, tray + hint        | k2.png, k3.png                                               | Nielsen 1, 9 error help                                         | Marcus, Priya                        | 3                               |
| 4   | Completion moment unclear: replay then only a small download icon and "New verses"; after-finish actions not visible after replay | Drawing, 100% state         | s1.png, t1.png                                               | Nielsen 1; objective 3 findability                              | All                                  | 3                               |
| 5   | Hint icon (magnifier) has no visible label; only way I escaped being stuck, and the last tiny area at 99% needs it                | Drawing top bar             | c1.png, r1.png                                               | Nielsen 6; WCAG 1.1.1 ok but sighted users need a visible label | Priya, Dana                          | 2                               |
| 6   | Reflect sheet: Share link low-prominence and partly behind "Done"; Pray field below fold; "Add a line" unclear                    | Reflect tab                 | x1.png, A1.png                                               | Nielsen 4/8; WCAG 1.4.10 reflow                                 | Sam (magnification), Priya           | 3                               |
| 7   | First-typing tap on collapsed Apply row did not focus the new field                                                               | Reflect tab                 | x1.png: Apply empty after typing                             | Nielsen 5 error prevention                                      | Everyone typing                      | 2                               |
| 8   | "Set 2 of 3" shown on "Latest" before earlier sets seen; unlock threshold "40 more areas" hard to gauge                           | Passage sheet               | o1.png, e1.png                                               | Nielsen 1, 2                                                    | Priya                                | 1                               |
| 9   | Library "New" row clipped at right edge, scroll not signalled; tray of 71 colors needs long horizontal scroll to reach a number   | Library, color tray         | l1.png, f1                                                   | Nielsen 6                                                       | Marcus, Dana                         | 2                               |

Worked well: one clear start button and plain text ("about 15 minutes"); instructions in plain words; honest locked-verse message with progress; verse typography large and readable; "New verses" button with dot, returns to "Passage" afterward; progress saved across reloads (44 of 371 on library card); reflection text saved; "All optional" reassurance; share panel with explicit toggles, prayer Off by default and a live preview; hit targets 44px+.

## Top 3 fixes

1. Make the numbers legible at first view (bigger, darker, auto-zoom to a start area) and make the first colored area give a visible reward.
2. Make the finish moment explicit and persistent: a visible "Finished" card with Read, Reflect, Share, Save, Print that does not vanish after the replay.
3. Fix the Reflect sheet layout: Share as a real button above "Done", Pray field reachable, Add-a-line focus, and give the hint a text label and color auto-select; warn if no color is selected.
