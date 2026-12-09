# Selah: build prompt for Claude Code

## Before you paste

1. Make an empty folder or GitHub repo and unzip this kit at its root, so `design/`, `content/` and `tools/` sit there.
2. Open Claude Code at that root and turn on plan mode.
3. Paste everything under "The prompt" below.
4. When the plan comes back, check it against the milestone list, then reply "approved".

---

## The prompt

You are a senior mobile engineer building v1 of **Selah**, an iOS and Android app for adults with ADHD. Users color a detailed Bible illustration by number, the way Happy Color works: about 70 colors and 300 to 450 small regions per picture, with pinch to zoom. Bible verses unlock in short sets as they color. Keep v1 small in scope and professional in quality. Do the job below completely and well. Do not add features that are not listed here.

### Sources of truth, in priority order

1. This prompt.
2. `content/psalm-23.json`: the content schema (v2) and the first puzzle: 371 regions, 71 colors. The verse text is BSB (Berean Standard Bible). Previews of the same puzzle are in `content/previews/`.
3. `design/Flow.dc.html`: an HTML prototype of the full flow. Its script holds the reference behavior: `tapRegion`, `giveHint`, unlock thresholds, the sheet, modals and share. Treat it as a spec. Do not port the markup or its runtime. Its picture is a toy with 8 areas and 6 colors: take the scale, zoom and palette behavior from this prompt, not from the prototype.
4. `design/StyleC.dc.html` (dark) and `design/StyleCLight.dc.html` (light): the visual style guide.
5. `design/usability-report.md`: findings already fixed in the prototype. Do not reintroduce them.

If two sources conflict, follow the higher one and note the conflict in your report.

### Stack (fixed, do not swap)

- Expo SDK (latest stable), TypeScript strict, Expo Router.
- @shopify/react-native-skia for the puzzle canvas and thumbnails (GPU rendering so 450 regions pan and zoom smoothly). Parse each region's `d` once with `Skia.Path.MakeFromSVGString` and cache it.
- Reanimated and Gesture Handler for pinch, pan, tap, the sheet and transitions.
- Zustand with persisted local storage for progress and reflections. No backend, no accounts, no analytics in v1.
- expo-font with Newsreader (headings and verses) and Instrument Sans (UI).
- Save image: a Skia offscreen snapshot at 2x the puzzle size, saved with expo-media-library. Share: expo-sharing or the native share sheet. Print: expo-print, as a one-page PDF with the art and the passage.
- Jest and React Native Testing Library for tests. ESLint and Prettier. GitHub Actions CI that runs lint, typecheck and tests.

### Product rules (non-negotiable)

**Content**
- Verses only, in BSB, with no commentary or devotional text and no audio.
- Passages are data. Load every passage from JSON with this schema, so adding a passage never needs code changes.

**Puzzle schema v2 (see `content/psalm-23.json`)**
- `size`: [width, height] of the puzzle coordinate space (1200 wide).
- `palette`: [{ n, hex }], numbered 1 to N, where N is between 60 and 80.
- `regions`: [{ id, n, d, label: [x, y], r }]:
  - `d` is a closed SVG path.
  - `label` is where the number goes, always inside the region.
  - `r` is the radius of the biggest circle that fits in the region.
  - Regions are stored largest first. Draw them in array order, and hit-test in reverse order so small regions win.
- `sets`: [{ unlockAtPercent, verses: [{ n, text }] }]. The last set is always at 100.

**Coloring (Happy Color mechanics)**
- The canvas opens fit to screen, showing the whole picture. Unfilled regions are paper white with a thin gray outline and their number. Filled regions show their color with no outline and no number.
- Navigation:
  - Pinch zooms from 1x to 8x around the pinch point, and one finger pans when zoomed in.
  - Double tap toggles between fit and 3x at the tap point.
  - A small "fit" button appears once zoomed in.
  - Tell a tap from a pan by movement under 8pt and duration under 250ms.
- Numbers:
  - Each region's number is drawn at `label`. Its size on screen is clamp(r × zoom × 1.1, 9pt, 22pt).
  - A number is hidden while its region's on-screen inner radius is under 6pt, and fades in as the user zooms in, the way Happy Color does.
  - Numbers can be 1 or 2 digits.
  - Number ink is the muted text color on paper white, and must meet 4.5:1.
- Numbers never pulse or animate by themselves, because finding them is part of the fun.
- Settings has a "Show matching areas" option (Happy Color style), ON by default. When it is on, unfilled regions of the selected color get a static light gray tint. Nothing animates.
- Palette:
  - A horizontally scrolling strip at the bottom shows every color that still has unfilled regions, in number order, as 52pt circles with the number inside.
  - Each swatch has a thin progress ring for that color.
  - The selected swatch is larger, with a ring, and stays scrolled into view.
  - When a color is finished, its swatch shows a check, then collapses out of the strip. Selection moves to the next unfinished color.
  - Swatch 1 starts selected.
- Filling:
  - Tapping inside an unfilled region of the selected color fills it immediately, with light haptics.
  - Be forgiving with tiny regions: if the tap lands within 10pt on screen of an unfilled region of the selected color whose on-screen radius is under 8pt, fill that region.
  - If the tapped region is a different number, select that color, scroll the strip to it, and show "That is a 34. Color 34 is selected, tap again to fill." The user taps again to fill.
- Help icon: an icon-only magnifier in the header, labeled "Show me one number" for screen readers.
  - It zooms and pans to one unfilled region of the selected color (or the nearest unfinished color if none are left), and rings it in gold for about 2.2 seconds.
  - Hide it once the drawing is complete.
- First run: a short status line, "Pick a color below, then tap its number on the picture. Pinch to zoom." It disappears after the first fill.
- The header shows overall progress as a percent of regions filled.
- Store the order of fills. It drives the completion replay.
- Performance:
  - Pan and zoom run at 60fps on an iPhone 12 or a mid-range Android with 450 regions.
  - A fill shows within 50ms of the tap.
  - The puzzle JSON parses in under 150ms.
  - Never re-parse paths on render.

**Verse sets and the sheet**
- Sets unlock when the share of regions filled reaches the set's `unlockAtPercent`. When a set unlocks, a bottom sheet opens by itself.
- Push-up layout: the art moves up and scales down so the sheet never covers it.
- The sheet's primary button is "Keep coloring". It ignores taps for 700ms after an automatic open, so reflex taps do not dismiss new verses.
- Hide the sheet by swiping it down, tapping its chevron, or using the primary button.
- When the sheet is hidden, a floating "Passage" button reopens it. It reads "New verses" with a dot when there are unread sets.
- The sheet has three tabs:
  - **Latest:** the newest unlocked set, with previous and next steppers through the sets.
  - **Passage:** all unlocked verses as plain text with verse numbers only. No set headers.
  - **Reflect:** locked until the drawing is complete.
- Locked sets show skeleton lines plus "Color N more areas to unlock".

**Completion**
- On the last fill, zoom back to fit, then play a replay of about 5 seconds: the regions fill again in the user's own order, as in Happy Color. Tapping skips it. With reduced motion, skip it.
- Then a modal opens over the screen. It shows the finished art, the title "Psalm 23 complete" and the translation name, plus a "Watch replay" text button.
- The modal's buttons: "Read the passage" as the primary action, then Save and Print, and a close X.
- After the modal closes, a download icon in the header reopens it. "Keep coloring" never appears after completion.
- The Passage tab on completion uses a taller sheet.

**Reflect**
- Observe: a free-write text box with no highlighting tools.
- Apply and Pray: optional, each behind an "Add a line" toggle. Everything here is optional.
- Persist the text per passage.
- A "Share my reflection" link appears only after the user has written something. It opens a preview with Observe, Apply and Pray toggles.
- Pray is off by default. Sections the user left empty are disabled. Shared text includes the passage reference.

**Library (home)**
- The header is the wordmark "Selah".
- Hero card: "Today's drawing", which is the first passage not yet completed. Its button reads Start, Continue or View, it shows a progress bar, and its thumbnail shows the user's actual fills.
- Section rows: Popular, New and Completed, derived from the `tags` field and from progress. Hide any empty section.
- Opening a drawing resumes exactly where the user left off. In the drawing, a back caret at top left returns to the Library.

**Theme**
- Evensong dark and Evensong Light. Follow the system setting by default, with an override in a minimal settings screen.
- Tokens:
  - Dark: bg #121826, surface #1B2336, line #2B3650, text #F3EEE3, muted #A6AEC0, primary #E9B949, on-primary #121826, accent #7FA6F5.
  - Light: bg #FFFFFF, surface #F7F2E8, line #E4DCCB, text #141A2B, muted #566078, primary #1F2D52, on-primary #FFFFFF, accent #E9B949, soft #FBEBC0, soft-text #6B4A00.
  - Radii: 14, 22 and pill.
- The art card is always paper white with a thin border. The art palette is identical in both themes.

**Accessibility (part of "done")**
- Every control has a role and a label.
- Regions cannot each be focusable at this scale. Give screen readers a puzzle summary, for example "Psalm 23, 34 percent colored, color 12 selected, 6 areas left in this color". Add a "Fill next area" accessibility action that fills one unfilled region of the selected color and announces what was filled.
- Text meets WCAG AA contrast.
- The layout works with Dynamic Type up to 200%.
- Respect reduced motion.
- Move focus into the sheet and modals when they open, and back to the trigger when they close.
- Do not use color alone to convey any information.
- Use light haptics on fill and unlock.

### Out of scope for v1

Do not build accounts, sync, push notifications, streaks, payments, audio, social feeds, other translations, or a content CMS. Do not build boosters or paid hints.

### Content pipeline (already built, keep it in the repo)

- `tools/make_puzzle.py` turns any illustration into a v2 puzzle:
  - It quantizes the picture to about 70 distinct colors in Lab color space.
  - It merges slivers, splits large areas into tap-sized cells, and traces smooth polygons.
  - It places each number at the most interior point of its region.
  - It writes previews and a stats file.
- Run: `python3 tools/make_puzzle.py art.png out/ --colors 70 --id <id> --title "<title>"`. Then copy `palette` and `regions` into the passage JSON and add the verse `sets`.
- `tools/paint_psalm23.py` paints placeholder art for Psalm 23. Before launch, replace it with commissioned or licensed art in the same style: flat painterly shading, clear silhouettes, soft gradients that turn into color bands. Then regenerate.
- Add `scripts/validate-content.ts`, and run it in CI and in tests. It fails when any of these is false:
  - the palette has 60 to 80 colors
  - there are 250 to 500 regions
  - every region number is in the palette, and every palette color is used
  - every label is inside its region
  - set percents go up and the last one is 100
- Do not rewrite the pipeline in TypeScript. You may fix bugs in it.

### How to work

**M0, Plan (stop and wait for my approval)**

Before writing any code, list:
- the folder structure
- the store shape and actions, which form the contract every other part depends on
- the theme token file
- the passage schema types
- your test plan
- how I will preview the app on my phone (I work from mobile and you run in the cloud: propose a concrete path, such as an EAS preview build or an Expo web preview, and say what it cannot verify, e.g. 60fps)
- the top 3 risks, with the fallback for each (the Skia canvas at 450 regions is the biggest)
- any open questions

Present the plan for my approval. When I approve, save it as PLAN.md as the first step of M1.

**M1, Foundation (blocking)**

Scaffold the project, theme tokens and fonts, the schema types and loader, and the content validator. Build the store with persistence: fills are a bitset or a sorted id list plus the fill order, never one object per region. Write the unlock, selection, auto-advance and forgiving-tap logic as pure functions with unit tests. CI must pass.

**M2, three independent workstreams**

These parts depend only on the M1 contracts. If you can use subagents, run them in parallel. Otherwise run them in order.
- **(a) Coloring screen:** the Skia renderer, pinch, pan and double tap, hit testing, number fading, the scrolling palette strip, the help icon, the status line, the header and the replay.
- **(b) Sheet and tabs:** gestures, push-up layout, the Passage button, Latest/Passage/Reflect, and Reflect persistence.
- **(c) Library, completion and sharing:** the Library home, the completion modal, Save and Print, and the share preview.

**M3, Integrate and reduce**

Wire the screens together, merge duplicate components into a shared UI kit, and delete dead code.

**M4, Blind review**

Start a fresh reviewer that has not seen your build notes. Give it only this prompt, the design files and the repo. It checks every rule above and returns a pass/fail checklist with file and line references. Fix every fail.

**After each milestone**

Run lint, typecheck and tests. Then report in 5 lines or fewer: what was done, what was verified and how, and anything blocked.

**Ask before:**
- adding a dependency not listed above
- changing the schema
- dropping a rule you think is wrong

When you think a rule is wrong, say so and say why. Do not quietly work around it.

### Definition of done

1. A fresh install opens on the Library.
2. A user can complete all 371 regions of Psalm 23 end to end:
   - seeing all 3 sets unlock
   - watching the replay
   - reading the full passage
   - writing a reflection
   - sharing it with Pray excluded by default
   - saving and printing the art

   Add a dev-only menu, hidden in release builds, that fills all but the last 5 regions, for fast testing.
3. Killing the app mid-drawing and reopening it resumes the same state, including the zoom level.
4. Pan and zoom hold 60fps on a real mid-range device. Measure it with a performance monitor, and report the number.
5. Both themes pass the contrast check.
6. CI is green, including the content validator.
7. A README covers how to run it and how to add a passage with the pipeline.
