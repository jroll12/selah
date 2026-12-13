# Usability Evaluation: Selah (web build, phone-sized touch screen)

**Date:** 2026-12-12
**Surface evaluated:** Library, drawing screen, verse sheet (Latest, Passage, Reflect), completion card, share preview, settings. Passages used: Psalm 23, 1 Samuel 17:45-47, Luke 2:8-14.
**Evidence base:** The live web export (dev menu on) driven in a real browser at 390 x 844 with touch events, keyboard and screenshots. Five simulated personas ran 15 to 60 driver calls each. I re-checked the claims that carry the most weight myself. **Confidence: Medium to High for what the app does, Low to Medium for what people would feel.**

> **Status (2026-12-13):** every finding below has a fix in the app except the three declined items. The list of changes and the reasons for the declines are in `PLAN.md`, "Changes from the usability study". The fixes were checked in the same web build with a scripted browser pass, not with new persona sessions.

> **How to read this:** This is a predictive evaluation, not user research. The five personas were all played by the same AI model, so agreement between them is weaker evidence than agreement between five real people. Severity ratings and success predictions are directional. Section 9 lists what only real users or a native build can answer.

## 1. Executive summary

Selah starts fast and is hard to break: no wrong fills, one tap to start, one tap to resume, a good "Show me one number" rescue, and a private-by-default share flow that three personas praised unprompted. Its weak points sit at the two moments the product depends on. **The first minute is hard** (numbers 8 to 10 px, art small in a tall card, first reward almost invisible), and **the verses are far away** (the first one costs 45 fills on Psalm 23 and the drawing screen shows no progress toward it). Predicted sentiment: likely around or slightly above average for sighted touch users, likely below average for keyboard and screen-reader users, until the picture can be colored without pointing at it.

Top issues: no non-touch way to color (S4, provisional until checked on native), tiny first view (S3), far first verse with no meter (S3), "Share my reflection" hidden behind Done (S3), Home ignoring an in-progress drawing (S3), no way to find the Christmas drawing (S3).

## 2. Study objective and scope

1. Can a first-time adult with ADHD start, continue and finish a drawing without help?
2. Do the verses reach the person without breaking the coloring flow?
3. Are the after-completion actions findable?
4. Is it usable by keyboard and assistive-technology semantics, and does it look polished?

Out of scope or not reached: Dynamic Type at 200%, reduced motion, native haptics, native Save, Print and Share sheets, native frame rate, measured contrast ratios.

## 3. Method note

Lenses: Nielsen's 10 heuristics, cognitive walkthrough, WCAG POUR, severity 0 to 4 (frequency x impact x persistence). Testers were blind: they read only `ut/STUDY.md` and the driver, never the code, specs or build notes. Limits that shape the findings:

- The driver reloads the page on every call, so sheet and modal state resets between calls. Findings that depend on a modal staying open across calls are discounted.
- The web build does not expose native accessibility actions. Anything about VoiceOver or TalkBack is a prediction.
- Tasks T4 used the dev menu "fill all but the last 5" to reach the end game. Reaching 100% by hand was not tested.
- Five reports from one model share blind spots. Findings seen by several personas are marked.

## 4. Personas

| Persona                                | Segment                                               | Context                                       |
| -------------------------------------- | ----------------------------------------------------- | --------------------------------------------- |
| **Dana Okafor, 34, UX/UI designer**    | ADHD, evaluates every control, both themes            | Fast, notices inconsistency                   |
| **Marcus Reyes, 41, warehouse lead**   | Happy Color veteran, one-handed                       | Skips instructions, expects genre conventions |
| **Ruth Albright, 64, retired teacher** | Late-diagnosed inattentive ADHD, new to coloring apps | Reads everything, afraid to break things      |
| **Sam Whitfield, 38, low vision**      | Keyboard and screen-reader user, ADHD                 | Judges by labels, roles, focus                |
| **Priya Natarajan, 27, grad student**  | Combined ADHD, short interrupted sessions             | Wants quick reward and easy return            |

## 5. Task scenarios

| #   | Scenario                                                                          | Success criterion                |
| --- | --------------------------------------------------------------------------------- | -------------------------------- |
| T1  | You just installed the app. Start coloring something.                             | One area colored                 |
| T2  | Parts of a Bible passage appear as you color. Read what you earned, then go back. | Read a verse, colored again      |
| T3  | You stop mid-drawing and open the app later. Pick up where you left off.          | Same drawing, same progress      |
| T4  | Finish a drawing (dev accelerator allowed).                                       | Completion shown                 |
| T5  | Read the passage, write a thought, send it to a friend, keep the prayer private.  | Share preview without the prayer |
| T6  | Keep a copy of the finished picture.                                              | Found save or print              |
| T7  | The screen feels too bright. Make it easier on your eyes.                         | Dark appearance on               |
| T8  | A friend says there is a Christmas picture. Find it and start it.                 | Luke 2 drawing open              |

Assignments: Dana T1, T2, T7, T8 plus a craft review. Marcus T1, T2, T4, T3. Ruth T1, T2, T4, T5. Sam T1, T2, T4, T5. Priya T8, T3, T4, T5, T6. Sam did not reach T3, T6, T7, T8.

## 6. Findings (severity-ranked)

"Verified" means I reproduced it myself after the sessions.

### S4

**[S4, provisional] No keyboard or screen-reader route to color an area.**
Drawing screen. The picture is one non-focusable image. Enter, Space and arrow keys do nothing.
_Heuristic:_ WCAG 2.1.1 Keyboard, 4.1.2. _Affects:_ Sam fully; any switch or keyboard user.
_What happens:_ Sam colored only by touch. The spec's "Fill next area" accessibility action is not exposed on web, so this may be a web-only gap.
_Confidence:_ High on web (my controls dump shows only an `img` with a progress label). Unknown on native. Rated S4 because it blocks the core task for a primary segment if native has the same gap.

### S3

**[S3] The first view is too small to read or tap.** Drawing screen, first open.
The art is 366 px wide, 305 px tall, inside a 654 px card, with about 170 px of empty paper above and below. Numbers are 8 to 10 px, some faint. _Heuristic:_ #1 visibility, WCAG 1.4.4, 2.5.8. _Affects:_ Dana, Marcus, Ruth, Sam (four of five).
_What happens:_ Ruth pinched to find any "1". Marcus guessed colors. Dana could not find color 1 and used the hint by accident of curiosity.
_Note:_ the faint numbers are the spec's fade-in for small areas, so they are intended, but they cost the first minute. _Verified:_ my screenshots show the same layout.
_Confidence:_ High.

**[S3] The first verse is far away and the drawing screen never shows how far.** Passage button and sheet.
First set unlocks at 12% of Psalm 23, which is **45 fills** (computed from the content: 12% of 371, rounded up). Dana's "32 areas" was a mid-count and Marcus's "about 47" included misses. The only countdown ("Color 32 more areas to unlock") is inside the sheet. _Heuristic:_ #1 visibility. _Affects:_ Dana, Marcus, Ruth, Priya.
_What happens:_ people reach the sheet early, see grey skeleton bars, and either leave or never learn a verse is coming. The ring on each color chip shows color progress, not verse progress.
_Confidence:_ High on the count, Medium on the impact on retention.

**[S3] "Share my reflection" is half hidden behind the Done button.** Reflect tab, bottom.
_Heuristic:_ #8 and #3, WCAG 1.4.10 reflow / 2.4.11. _Affects:_ Ruth, Sam, Priya (three of five).
_What happens:_ the link sits at y 761 to 805, Done at y 788 to 832, so Done covers 17 px of the 44 px target and nearly all of the text. People find it only by scrolling. _Verified_ with the element boxes and a screenshot.
_Confidence:_ High.

**[S3] Home shows "Start" on the first unfinished drawing, not the one you are in.** Library hero.
_Heuristic:_ #6 recognition. _Affects:_ Priya (T3), anyone who switches drawings.
_What happens:_ with Luke 2 in progress, the hero still said Psalm 23 "Start 0%" and the in-progress drawing was a small tile in the "New" row. _Verified._ This follows the spec ("first passage not yet completed"), so it is a spec decision to revisit. Marcus's resume was one tap only because he happened to be on the hero drawing.
_Confidence:_ High.

**[S3] No way to find a drawing by theme, so Christmas is a guess.** Library.
Tiles carry only the verse reference. No season label, category or search. _Heuristic:_ #2 match with the real world. _Affects:_ Dana, Priya. Both found Luke 2 by guessing or by recognizing the thumbnail; a person who does not know the Bible would fail.
_Confidence:_ High for the gap, Medium for the failure rate.

**[S3] Focus and modality in sheets and screens.** Verse sheet, dialogs, screen changes.
Focus stays on the page body after opening a drawing and after a verse unlocks. Escape did not close the sheet, Enter and Space did not switch tabs, background controls stay exposed while a sheet is open. _Heuristic:_ WCAG 2.4.3, 4.1.2. _Affects:_ Sam.
_Confidence:_ Medium. Sam flagged his own key timing as a possible cause, and native focus behavior is different.

**[S3] 71 color swatches are 71 Tab stops, and "Open passage" comes after all of them.** Drawing screen.
_Heuristic:_ #7 efficiency, WCAG 2.4.1. _Affects:_ Sam. _Verified_ (71 tab-role controls in my dump).
_Confidence:_ High on web, unknown for native swipe order.

### S2

**[S2] Double tap does not zoom.** Canvas. _Verified_ twice with raw touch events at 60 ms and 150 ms: both fill an area and the view stays at fit. The plan says a second tap within 250 ms toggles zoom. The code for it exists, so the cause is not clear. _Affects:_ Marcus and any genre veteran. _Confidence:_ High that it happens on web, unknown on native.

**[S2] The first fill is nearly invisible.** Drawing screen. A tiny dot appears, the helper sentence disappears, and the header still says 0% (1 of 371 rounds down). _Affects:_ Ruth, Dana. _Heuristic:_ #1.

**[S2] Icon-only controls with no visible words.** The magnifier ("Show me one number") reads as search to Dana, Ruth and Priya yet was the rescue for everyone. The download arrow that reopens the completion card has no visible label (Priya, Ruth). The sun icon opens Settings, not a theme switch (Dana), and the theme names "Evensong" and "Evensong Light" do not say dark or light. _Heuristic:_ #2, #6.

**[S2] Typing lost after "Add a line" on Reflect.** Focus stays on the toggle instead of the new field (Ruth, Sam). Matters most for keyboard users. Touch users tap the field.

**[S2] The verse sheet opens by itself and covers about 60% of the screen** at the moment of unlock (Dana). This is the spec on purpose, with a 700 ms tap guard. Treat as a hypothesis for real users.

### S1

- No visible undo (Marcus). Rated down from his S2: the app fills only the selected color, so a wrong fill is nearly impossible, as his own report notes.
- A finished color just disappears from the tray with no cue (Marcus).
- The replay before the completion card can only be skipped by tapping the picture (Marcus, Sam).
- Two different "Share" actions with different meanings (Priya). The share preview shows the reference but not the verse text (Priya).
- Home hero title wraps at "17:45-" (Marcus). Settings switch is 40 x 20 (Dana). Dark theme keeps bright paper (Dana, by spec).

### Disputed, retest before acting

**Completion moment unclear.** Ruth saw only a small arrow and "New verses" after the replay. Marcus and Priya saw the card with Read, Save, Share and Print. The driver reloads between calls, which resets the card, so Ruth's report is probably a harness effect. The unlabeled arrow for reopening it is a real S2 (above).

### What worked well (several personas agreed)

- One clear start action on Home, and one-tap resume (all).
- Tapping another color's number selects it and explains, with matching areas shaded. No wrong fills (Marcus, Ruth, Dana).
- "Show me one number" rescues the end game (all).
- The tray shows only remaining colors, each with a progress ring.
- Pray is off by default and the preview excludes it (Ruth, Sam, Priya).
- Roles, names and states are exposed, the picture has a progress summary, focus ring is visible (Sam).
- Both theme paths work with good parity (Dana). Progress and reflection text persist across reloads (Ruth, Priya, Dana).
- No persona raised a problem specific to the two new puzzles beyond discoverability.

## 7. Predicted metrics (directional, not measured)

| Task                 | Predicted success                          | Relative effort | Main breakpoint                                  |
| -------------------- | ------------------------------------------ | --------------- | ------------------------------------------------ |
| T1 First run         | High                                       | Medium          | Finding the first number; invisible first reward |
| T2 Verses            | Medium                                     | High            | 45 fills to the first verse, no meter            |
| T3 Resume            | High on the hero drawing, Medium otherwise | Low to Medium   | Hero ignores in-progress drawing                 |
| T4 Finish            | Medium to High                             | Medium          | Last areas are tiny; hint is icon-only           |
| T5 Reflect and share | Medium by touch, Low by keyboard           | Medium          | Share link hidden behind Done                    |
| T6 Keep the art      | High to find, native result unknown        | Low             | Arrow icon has no label; native sheets untested  |
| T7 Dark mode         | High                                       | Low             | Sun icon misleads                                |
| T8 Christmas         | Medium                                     | Medium          | No seasonal label                                |

Overall sentiment: likely average to slightly above for sighted touch users, likely below average for keyboard and screen-reader users.

## 8. Recommendations (impact x effort)

### Quick wins

1. Pad the Reflect scroll area and put "Share my reflection" above Done (finding: hidden share link).
2. Add visible words to the hint and completion icons, use a gear for Settings, name themes "Evensong (light)" and "Evensong (dark)" (icon-only controls).
3. Add a "Christmas" tag and show a seasonal row or chip in the Library. Tags already exist in the content, so this needs no schema change (theme discovery).
4. Make the first fill visible: a brief confirmation and a header that shows the fill count until it passes 1% (first fill).
5. Fix the Home hero title wrap and the 40 x 20 switch.

### Major fixes

1. **Rethink the first minute.** Options: shrink the dead paper above and below the art; on a first open with no fills, zoom to the selected color's areas the way the hint does. _This conflicts with the spec rule that the canvas opens fit to screen, so it needs your decision._
2. **Bring the first verse closer and show the way.** Put the first set at about 5% (about 20 fills on Psalm 23) and add "next verse in N areas" to the Passage button. The short puzzles already unlock at 15 to 35%.
3. **Hero shows the drawing you last touched** when it is unfinished, else the first unfinished one. _Conflicts with the spec ("first not yet completed")._
4. **Accessibility pass on native first.** Check VoiceOver and TalkBack for the "Fill next area" action. On web, add a real button for it. Use one tab stop for the tray with arrow keys, make sheets modal (focus in, Escape closes, focus back), and move focus to a new field after "Add a line".
5. **Find why double tap fills instead of zooming** (reproduced on web, code path looks right).

### Later

Color-complete cue, a skip control on the replay, a single name for the two Share actions, verse text in the share preview.

## 9. Validate with real users

| Question                                                                                         | Cheapest method                                                                |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Is a 45-fill wait for the first verse tolerable, and does a meter or an earlier verse change it? | 5-user moderated test of the first 5 minutes; analytics on time to first verse |
| Does the tiny first view cost people before the first fill?                                      | Same test; log time to first fill and first hint use                           |
| Does the auto-opening sheet annoy or reward?                                                     | A/B or moderated test, with and without auto-open                              |
| Do people find "Show me one number" without being stuck first?                                   | Moderated test, watch first-click                                              |
| Does keyboard and screen-reader coloring work natively?                                          | Native VoiceOver and TalkBack pass by a person who uses them daily             |
| Do double tap, haptics, Save, Print and Share work on a phone?                                   | Expo Go or an EAS build on an iPhone and an Android                            |
| Does anything break at 200% text?                                                                | Dynamic Type pass (not tested in this study)                                   |
| Can someone who does not know the Bible find the Christmas drawing?                              | 5 users, task T8 only                                                          |
| Is the share panel understood as private by default?                                             | Moderated test of T5 with a real prayer line                                   |

## Appendix: session notes

Per-persona traces and screenshot paths are in `ut/sessions/` (dana.md, marcus.md, ruth.md, sam.md, priya.md). The study plan is `ut/STUDY.md` and the browser driver is `ut/drive.cjs`.
