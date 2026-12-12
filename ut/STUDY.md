# Selah usability study plan (synthetic, predictive)

Product: Selah, a color-by-number app with Bible illustrations, for adults with ADHD. You color numbered areas of a picture; verses of the passage unlock as you go. Evaluated through its web build on a phone-sized screen (390 x 844, touch).

This is a predictive evaluation with simulated personas. No real person takes part.

## Objectives

1. Can a first-time adult with ADHD start, keep going, and finish a drawing without help?
2. Do the verses reach the person (noticed, read, found again) without breaking the coloring flow?
3. Are the after-completion actions (read, reflect, share, save, print) findable and clear?
4. Is the app usable by keyboard and screen-reader semantics, and does it look and read as polished?

## Personas

1. **Dana Okafor, UX/UI designer, 34.** ADHD diagnosed in her twenties. Plays coloring apps to decompress. Reviews any app the way she reviews a client's: hierarchy, spacing, type, consistency between screens, affordances, both light and dark themes, empty and edge states. Fast, notices everything, impatient with ambiguity.
2. **Marcus Reyes, warehouse shift lead, 41.** ADHD combined type. Has finished hundreds of Happy Color pictures, plays one-handed on breaks. Skips all instructions, taps fast, expects the genre's conventions (pinch, double tap, finding the last areas). Low patience for anything slower than he is used to.
3. **Ruth Albright, retired teacher, 64.** Inattentive ADHD, diagnosed late. Reads her Bible daily, has never used a coloring app. Reads every word on screen, deliberate, worried about doing something wrong or losing her work. Taps carefully, sometimes slightly off target.
4. **Sam Whitfield, accessibility tester and low-vision user, 38.** ADHD. Uses a keyboard and a screen reader most of the time, magnification otherwise. Judges by what the labels, roles, states and focus order say, not only by what the screen looks like.
5. **Priya Natarajan, grad student, 27.** ADHD combined type. Sessions of two or three minutes between other things, often interrupted. Wants a quick reward, an easy way back in, and to share something meaningful with a friend.

## Task scenarios (goal-based, do not name controls)

- **T1 First run.** You just installed the app. Start coloring something. Success: at least one area is colored.
- **T2 Verses.** As you color, the app gives you parts of a Bible passage. Read what you have earned so far, then go back to coloring. Success: read the unlocked verse text, then colored again.
- **T3 Interrupted.** You have to stop in the middle of a drawing. Later you open the app again. Pick up where you left off. Success: back in the same drawing with the same progress.
- **T4 Finish.** Finish a drawing. Success: the app shows that the drawing is complete. Test accelerator, not part of the product: the drawing screen has a "Dev" menu with "Fill all but the last 5 areas". Use it so you only have to find and color the last areas yourself. Do not judge the Dev menu.
- **T5 Reflect and share.** After finishing, read the whole passage, write a short thought about it, and send it to a friend, but keep your prayer private. Success: a share preview with your words, without the prayer part.
- **T6 Keep the art.** Keep a copy of your finished picture, on your phone or on paper. Success: found the way to save or print it.
- **T7 Comfort.** It is late and the screen feels too bright. Make the app easier on your eyes. Success: the app is in a dark appearance.
- **T8 Christmas.** A friend says there is a Christmas picture in the app. Find it and start it. Success: the Christmas drawing is open.

## Assignments

| Persona | Tasks                                                                        |
| ------- | ---------------------------------------------------------------------------- |
| Dana    | T1, T2, T7, T8, plus a craft review of every screen she sees, in both themes |
| Marcus  | T1, T2, T4 (on the big Psalm 23 drawing), T3                                 |
| Ruth    | T1, T2, T4 (on a drawing she picks), T5                                      |
| Sam     | T1, T2, T4, T5, keyboard and labels first                                    |
| Priya   | T8, T3, T4, T5, T6                                                           |
