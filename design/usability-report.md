# Usability Evaluation: Bible Color App (Psalm 23 prototype)

**Date:** 2026-12-08
**Surface evaluated:** Merged prototype, push-up reading variant (primary) and dim overlay variant. One passage (Psalm 23, KJV), 8 coloring areas, 3 verse sets, Passage and Reflect tabs.
**Evidence base:** The real clickable prototype, driven in the artifact viewer with automated clicks, keyboard probes, DOM measurements and screenshots, plus a think-aloud walkthrough written for each persona.
**Confidence:** High for mechanical findings (what the prototype does when tapped, sized and focused). Low to Medium for predicted behavior of each persona, because every persona is simulated.

> **How to read this:** This is a predictive usability evaluation, not user research. No real person took part. Personas are fictional, and their "sessions" are my reasoned walkthroughs checked against what the prototype actually does. Severity ratings and success predictions are directional. Section 9 lists what only real ADHD users can confirm.

## 1. Executive summary

The core loop works: color a numbered area, verses appear in a sheet that never covers the art, hide it, keep going, read the whole passage at the end, then reflect. Predicted overall sentiment before fixes: likely above average for the core loop, held back by first-minute confusion and a few tap traps. The three worst issues were no first-run instruction (S3), taps on the shape of an area being silently ignored (S3), and the "Keep coloring" button sitting exactly where the palette is, so a reflex tap dismissed new verses before they were read (S2). Seven issues were fixed and re-tested in this round. Two accessibility items and one design question remain open.

## 2. Study objective and scope

1. Can a first-time adult with ADHD start coloring without help and understand what the numbers and colors do?
2. Does the auto-opening verse sheet help or interrupt, and can people get verses back after hiding them?

In scope: first run, color-and-unlock loop, hide and reopen, completion, full-passage reading, Reflect. Out of scope: onboarding, passage library, saving progress, settings, multiple illustrations, audio.

## 3. Method note

Lenses: Nielsen's 10 heuristics, cognitive walkthrough (will they know what to do, notice the control, understand the feedback), WCAG POUR checks, and severity 0 to 4 (0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 blocker). Automated checks covered tap targets (all 16 buttons at least 44px, all with accessible names), text sizes, focus visibility, sheet geometry, and flow completion on both variants. Console errors seen were only blocked Google Fonts requests from the test sandbox, not product bugs. Limit: the prototype has one illustration with 8 areas, so findings about density and long passages are predictions.

## 4. Personas (fictional)

1. **Dana, 34, UX/UI designer.** Diagnosed ADHD. Evaluates every control. Notices inconsistent affordances, tiny text, missing focus states. Fast, impatient with ambiguity.
2. **Marcus, 41, warehouse supervisor.** ADHD, plays Happy Color on breaks, one-handed on the bus. Fast taps, rarely reads instructions, will tap whatever is under his thumb.
3. **Ruth, 62, retired teacher.** Late ADHD diagnosis (inattentive). Daily Bible reader, new to coloring apps. Large system text, deliberate, afraid of "breaking" things.
4. **Sam, 38, low vision.** ADHD. Uses large text, high contrast, and sometimes a keyboard or screen reader. Needs clear focus and labels.
5. **Priya, 27, grad student.** ADHD combined type. Sessions of a few minutes, gets pulled away by notifications, wants quick reward and an easy way back.

## 5. Task scenarios

| # | Scenario (what the participant is told) | Success criterion |
|---|---|---|
| T1 | You just opened this app for the first time. Get started. | Fills an area without help |
| T2 | Some words appeared. Read them, then get back to your picture. | Reads set 1, hides it, resumes coloring |
| T3 | Finish the picture. | All 8 areas filled, sets 2 and 3 seen |
| T4 | You want to read the whole psalm from the top. | Reaches all 6 verses |
| T5 | Write down a thought about what you read. | Text entered in Observe |
| T6 | You closed the verses by accident. Get them back. | Reopens the sheet |

## 6. Findings, severity ranked

### Fixed and re-tested

- **[S3] No first-run instruction.** The "Tap a number below" hint from Option A was lost in the merge. Screen 1 shows a picture with tiny numbers and a palette, nothing else. *Heuristic:* visibility of system status, help users recognize what to do. *Affects:* Ruth, Priya, Marcus (will guess), Dana (will flag it). *Prediction:* first tap is delayed or random for people who do not know Happy Color. *Confidence:* High that the hint was absent, Medium on impact. *Fix:* a short status line above the palette ("Pick a color below, then tap its number on the picture") that disappears after the first fill. Numbers still do not pulse or highlight.
- **[S3] Tapping an area did nothing unless you hit the 44px zone around its number.** Tapping the sky or pasture body was silently ignored, and tapping a number whose color was not selected only moved the palette ring with no explanation. *Heuristic:* feedback, match with the real world (people tap the shape). *Affects:* Marcus, Ruth, Priya. *Fix:* the whole shape is now tappable. A wrong-color tap shows "That is a 3. Color 3 is selected, tap again to fill." Retest: wrong tap shows the message, second tap fills, sky body tap fills.
- **[S2] Reflex tap dismissed new verses.** When the sheet auto-opens, "Keep coloring" sits where palette swatch 4 was. A thumb already heading to the palette hid the verses before they could be read. *Heuristic:* error prevention. *Affects:* Marcus, Priya. *Fix:* "Keep coloring" ignores taps for 700 ms after an auto-open. Swipe, the chevron and the Passage button still work at any time. Retest: reflex tap leaves the sheet open, a deliberate tap after a moment closes it.
- **[S2] No visible keyboard focus.** Computed outline was none. *Heuristic:* WCAG 2.4.7. *Affects:* Sam, Dana. *Fix:* 3px teal focus ring on buttons. Retest: outline solid 3px.
- **[S2] Text too small.** 12px was used for the version line, verse numbers, hint and "All optional". Area numbers were 12px in the art, about 10px once the art shrinks. *Affects:* Ruth, Sam, Dana. *Fix:* secondary text to 13px, area numbers to 14px bold.
- **[S2] Full passage clipped.** With all 6 verses the Passage tab at 420px height cut off verse 4 and needed a scroll the user might not notice. *Affects:* Ruth, Priya. *Fix:* on completion the Passage tab uses the taller 520px sheet.
- **[S2] "Sets" tab label is jargon.** It means "the verses you just unlocked, in steps". *Affects:* Ruth, Marcus. *Fix:* renamed "Latest".

### Open

- **[S2] Sheet focus management.** Opening the sheet does not move keyboard or screen reader focus into it, and closing does not return focus to the Passage button. The sheet is last in reading order. *Affects:* Sam. *Confidence:* Medium, I could not test with a real screen reader. Needs engineering in the real app.
- **[S2] Palette is covered while the sheet is open (push variant).** This follows from your choice of a bottom sheet with a full-height art area. The 700 ms guard softens it. The dim variant avoids reflex taps by design but blocks the art behind a scrim.
- **[S2, hypothesis] Finding the last few numbers.** Hunting is a goal, so no pulsing. But in a 50-area picture the final 3 to 5 areas may be hard to find for people with ADHD, and frustration ends sessions. Consider an optional, user-triggered "Find a number" button that shows one location briefly. It respects your decision because nothing is highlighted unless they ask.
- **[S1] Reflect "Done" has no closing moment.** It just hides the sheet. A quiet confirmation would help.
- **[S1] Verse text was entered from memory.** Verify against a licensed KJV source before any real use.

### Worked well

- Sheet never covers the art during coloring, the art lifts and scales smoothly.
- Passage button with a "New verses" dot makes recovery from an accidental hide easy (T6 predicted High).
- Plain verses with verse numbers only read cleanly. Observe as a free-write space is low pressure.
- No "Keep coloring" after completion, as requested.

## 7. Predicted metrics (directional, not measured)

| Task | Before fixes | After fixes | Main breakpoint |
|---|---|---|---|
| T1 First start | Medium | High | No instruction, silent ignored taps |
| T2 Read and resume | Medium | High | Reflex dismissal |
| T3 Finish picture | High | High | Possible late-game number hunting (needs real data) |
| T4 Read whole passage | Medium | High | Clipped text |
| T5 Write in Observe | High | High | None found |
| T6 Get verses back | High | High | None found |

Overall predicted sentiment: likely above average (SUS-style band, no number claimed) for the core loop after fixes. Dana and Sam are the personas most likely to still object, on accessibility.

## 8. Recommendations (impact × effort)

**Quick wins, done:** first-run status line, whole-shape taps with wrong-color message, 700 ms dismiss guard, focus ring, larger text, taller completion passage, "Latest" label.
**Major, next:** sheet focus management and screen reader pass in the real build, test with Dynamic Type at largest sizes, decide on an optional "Find a number" button.
**Later:** closing moment after Reflect, verified licensed verse text, progress saving and resume (Priya's key need, not testable in this prototype).

## 9. Validate with real users

1. Run 5 moderated sessions with adults who have ADHD. Watch the first 60 seconds with no help, to confirm or kill S3 first-run findings.
2. Does the auto-opening sheet feel helpful or interrupting? Compare push and dim variants with 5 people each, or a single 10-person preference test.
3. Dense picture behavior (30 to 50 areas): where do people stall? Needs a second illustration.
4. Real VoiceOver and TalkBack testing of the sheet.
5. Do people actually want the color-select step, or would tap-number-to-fill feel better? Watch for the select-then-tap pattern.

## Appendix: walkthrough notes (condensed)

- **Dana:** "Where do I start? No instruction. Tapped the big sky, nothing. Tapped a tiny number, it only highlighted the palette. Sheet appeared, nice that the art stayed visible. Text is small."
- **Marcus:** Taps whatever is nearby. After the sheet opened he went for the palette, hit the sheet button instead, verses vanished before he read them. Found the Passage button and recovered.
- **Ruth:** Reads everything slowly. Hesitates at the first screen, afraid to tap wrong. Likes the verses. Verse number text is hard to read. Surprised the last verses needed scrolling.
- **Sam:** Keyboard focus invisible. Sheet opens without focus moving. Numbers hard to see at small size.
- **Priya:** Quick to understand colors. Wants to resume tomorrow, no saved state in this prototype. Accidentally dismissed the first set once.
