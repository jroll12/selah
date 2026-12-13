# Selah usability session: Priya Natarajan (persona 5), web build 390x844

Tasks run: T8, T3, T4, T5, T6. Screenshots in /home/user/selah/ut/shots/priya/. OBSERVED = what the app did. PREDICT = what I think Priya would feel. Share, save and print native sheets cannot open on web; see the end of each of T5 and T6.

## T8 Christmas

1. (Observed) Opening the app: home shows a big "Today's drawing" card for Psalm 23 with "Start", and a "New" row of tiles labeled only by verse reference (1 Samuel 17:45-47, Luke 2:8-14, Philippians 4:6-7, Psalm 139:13-16). Shot: home.png.
2. "A friend said Christmas. None of these say Christmas." (Predict) She scans titles for the word, finds none. The thumbnail with an angel and shepherds, plus "Luke 2", is a guess she can make only if she knows the Bible or the story. Someone who does not would be stuck.
3. The row is cut off at the right edge (third tile is clipped), which hints at sideways scroll. I dragged it once (home2.png) and tapped Luke 2:8-14. It opened (luke.png).
4. (Observed) Home has no search, no category, no "Christmas" label, no seasonal section.

Outcome: completed with difficulty (only because the persona can recognize Luke 2 from the image; no word "Christmas" anywhere).
Breakpoints: tiles named by reference only; no topic or season labels or search; carousel peeks only slightly.

## T3 Interrupted

1. Opened Luke 2, picked color 1, tapped numbered areas. First tap gave a filled area immediately and the progress went to 1% (c2.png). Reward is fast (first tap, about 3 taps to see paint).
2. Phone call: ended the session. Reopened with goto "/".
3. (Observed) Home (back1.png) still shows Psalm 23 as "Today's drawing", Start, 0%. The partly colored Luke picture is only a small tile in the New row: "1% colored" with the painted bits visible on the thumbnail. No "Continue" card.
4. I tapped the Luke tile; opened at the same place, 1%, same colored areas (resume.png). Progress saved.
5. (Observed) The reflection text I wrote later also survived a reload.

Outcome: completed (progress safely kept) but completed with difficulty on findability: she must remember which drawing, and the home screen pushes her to the other drawing.
Breakpoints: no "Continue where you left off" on home; the hero card ignores in-progress work. (Predict) With a 2 minute window, the 3 to 5 seconds of hunting plus the risk of tapping Start on Psalm 23 would hurt.

## T4 Finish (used Dev menu "Fill all but the last 5 areas", per brief)

1. Dev fill worked: 98% and the picture is mostly colored (fill.png). Palette shows only the colors still needed (39, 40), which is a good hint.
2. Tapped 40 areas. First tap on an area gives the message "That is a 40. Color 40 is selected, tap again to fill." (last2.png). Second tap fills. Confusing: tapping the right number at first showed this message, since the area's color was already selected only after tapping the chip. Priya taps the wrong target a lot at this size.
3. The last pieces were tiny (small white discs with a tiny "39" printed beside them). I could not see them at full zoom. The palette says "Color 39, 3 areas left" (in the control label, not visible text).
4. I pinched in and panned; still hard to find (z1.png). Then I tried the magnifier icon at the top right (labeled "Show me one number" in the accessibility tree; icon only). It zoomed the picture to the next unfinished area and ringed the number (f2.png). That was the key to finish. After the zoom, the tap target was the grey ring around the yellow disc, not the number itself; I missed it twice (f1.png) and succeeded when I tapped the ring (g1/g2).
5. Three rounds of magnifier then tap; the last tap reached 100% and the completion sheet came up ("Luke 2:8-14 complete", picture, Watch replay, Read the passage, Save, Share, Print) (done1.png, mid-fade; done2/comp.png settled).

Outcome: completed with difficulty. Breakpoints: last-areas hunt (tiny discs, number labels at the edge), zoom stays zoomed after the magnifier so next steps are disorienting, magnifier is an unlabeled icon, two-tap fill hint reads like an error.
Worked well: "Show me one number" really rescues the end game; palette shows only remaining colors; clear complete screen with all actions.

## T5 Reflect and share

1. After finishing, the completion sheet is shown automatically. "Read the passage" shows verses with tabs Latest / Passage / Reflect and "Continue to Reflect" (pass1.png).
2. Reflect has three boxes: Observe (open), Apply and Pray collapsed behind "Add a line" links (ref1.png). Labeled "All optional" and friendly copy. Good.
3. Gotcha (my error but a real one): every reopen the drawing closes the sheet, so tapping where the sheet used to be hit the picture. The text did save (r7/r8.png show it after reload).
4. Typed an Observe thought and a prayer. At the bottom a plain text link "Share my reflection" sits right behind the big Done button, half hidden until the page is scrolled (ref5.png vs r8.png, the first view overlaps it with the Done bar). Predict: she taps Done and never finds Share. Because the prayer box is tall, the link is pushed off the first screen.
5. Tapping it opens "Share reflection": "Choose what goes in. Prayers stay private unless you turn them on." with toggles Observe On, Apply (disabled, "Nothing written"), Pray Off, Drawing On, and a live preview showing "Luke 2:8-14 (BSB) / Observe / Good news for everyone, even the night shift." and "Your finished drawing is included as a picture." (sh2.png). The prayer was not in the preview. Exactly the goal.
6. Tapping Share on web showed nothing; the native share sheet is not testable here.

Outcome: completed (preview with my words, no prayer) with difficulty on findability of the Share link.
Breakpoints: "Share my reflection" is a low-weight text link hidden under the Done bar; two other Share buttons exist (completion sheet "Share" for the picture), so the distinction is unclear; preview shows only the reference, not the verse text; Share does nothing visible on web.
Worked well: privacy default for Pray, preview that matches what is sent, toggles that say On/Off in words.
Only a native build can confirm: the real share sheet, that the image attaches, and that the prayer is really absent from the sent payload.

## T6 Keep the art

1. Reopened the completed drawing. The top-right icon (download arrow, label "Open completed drawing") brings back the completion sheet with Save, Share, Print (comp.png). Findable if she notices the arrow; the sheet is the only place.
2. Tapped Save: the sheet shows "Saved. Check your downloads." (sv.png). On web it seems to trigger a download; whether it goes to the phone photo library only a native build can confirm. "Check your downloads" is wording for the web; on a phone she would want "Saved to Photos".
3. Tapped Print: the sheet shows "Opening print" and dims the buttons (pr.png). The browser print dialog does not show here; only native can confirm print.

Outcome: completed (Save and Print found, with feedback), pending native confirmation.
Breakpoints: the completion sheet is only offered once automatically and later only via an unlabeled arrow icon; that icon looks like a generic download.

## Issues found

1. Home does not resume in-progress drawing. Where: Home hero card ("Today's drawing", Psalm 23, Start, 0%) and the tile row. Evidence: back1.png, Luke is only a small "1% colored" tile. Heuristic: Nielsen 6 recognition over recall, 7 flexibility; also Fogg-style reentry cost. Affects Marcus, Ruth, anyone with interrupted sessions. Severity 3: the persona's core scenario and the spec's resume goal, workaround exists.
2. Christmas picture cannot be found by name. Where: home "New" tiles named by reference only. Evidence: home.png, no word Christmas, no categories or search. Heuristic: Nielsen 2 match with the real world, 6; WCAG 2.4.5 multiple ways (search or categories). Affects Ruth (reads the Bible but may not map the reference to the season), Dana, anyone told about a picture by a friend. Severity 3: task only succeeded by guessing from the thumbnail.
3. "Share my reflection" hidden behind the Done bar. Where: Reflect tab, bottom. Evidence: ref5.png (clipped label), r8.png after scrolling. Heuristic: Nielsen 1 visibility, 7; WCAG 1.4.10 reflow style overlap, 2.4.11 focus obscured. Affects Ruth, Sam (focus under sticky bar), everyone. Severity 3: the goal sharing action is nearly invisible and Done is the loud choice.
4. Last uncolored areas are tiny and hard to find; the magnifier is an unlabeled icon. Where: drawing top bar. Evidence: z1.png, find.png, f2.png. Heuristic: Nielsen 6, 10 help; WCAG 2.5.8 target size (small disc), 1.1.1 (icon relies on its label in the accessibility tree only). Affects Marcus, Ruth, Dana, low vision Sam. Severity 2: finish is possible once she finds the magnifier, but it is the finish line and is frustrating.
5. After "show me one number" the tap must hit the ring, not the number; first tap says "That is a 40. Color 40 is selected, tap again to fill." which reads like an error. Evidence: f1.png, last2.png. Heuristic: Nielsen 5 error prevention, 9. Affects Ruth, Marcus. Severity 2: causes missed taps and double taps at the end.
6. Completion sheet reachable later only through a download-arrow icon, and the sheet closes on every reopen (passage, reflect, share all reset). Evidence: comp.png, ref1/ref6.png. Heuristic: Nielsen 6, 3. Affects Ruth, everyone who comes back later. Severity 2: after interruption she must remember where Save, Share, Print live.
7. Save feedback says "Saved. Check your downloads." and the Reflect share preview omits the verse text. Where: completion sheet, share preview. Evidence: sv.png, sh2.png. Heuristic: Nielsen 2 (web wording on a phone), 4. Affects all. Severity 1: wording and a nicer share, not blocking. Native confirmation still needed.
8. Two "Share" actions (picture on completion sheet, reflection in Reflect tab) with different content. Evidence: comp.png vs sh2.png. Heuristic: Nielsen 4 consistency. Affects Ruth, Sam. Severity 1.
9. Full-screen sheet transitions captured mid-fade (done1.png, sh1.png) with text overlapping at partial opacity. Likely only a screenshot timing artifact. Severity 0 (note only).

## What worked well

- Instant reward: first tap fills an area and the percent moves (c2.png).
- Progress and written text survive closing the app.
- Palette shows only the remaining colors near the end; progress ring on each chip.
- Completion sheet is clear, warm, and lists Save, Share, Print.
- Reflect is genuinely optional with calm copy; the share sheet makes prayer private by default and shows an exact preview.
- Magnifier ("Show me one number") rescues the end game.

## Top 3 fixes

1. Put a "Continue" card (in-progress drawing, with percent) at the top of Home, and keep Today's drawing below it.
2. Add words to the library: a short title or tag (for example "Christmas") on tiles and a simple search or category row.
3. Make "Share my reflection" a visible secondary button above Done (not hidden under it), and label the magnifier and the download arrow with text ("Find a number", "Save or share"). Keep the sheet open state on reopen.
