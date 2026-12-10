# Selah v1 plan (approved 2026-12-09)

Source of truth is `PROMPT.md`. This file records the approved M0 plan and the decisions made with the owner.

## Decisions

- "Show matching areas" defaults ON.
- Keep the placeholder Psalm 23 art for now.
- Owner tests on an iPhone with no Apple Developer account, so the per-milestone preview is the **web build on GitHub Pages**. Expo Go (free, App Store) is the optional path for native-only checks once it supports our SDK.
- Today's drawing order: passages tagged `today` first, then by file name. No schema change.
- Forgiving taps apply as specified, including regions whose number is hidden at the current zoom.
- Dependencies approved beyond the listed stack: `@react-native-async-storage/async-storage`, `expo-haptics`, `expo-file-system`, `expo-updates`, `@expo-google-fonts/newsreader`, `@expo-google-fonts/instrument-sans`, and dev tools `jest-expo`, `@testing-library/react-native`, `eslint-config-expo`, `prettier`, `eslint-config-prettier`. The web preview adds `react-native-web`, `react-dom` and `@expo/metro-runtime`.

## Spec interpretations and conflicts (prompt wins)

1. A fill happens on the first tap, with no wait for a double tap. A second tap within 250ms and 24pt toggles zoom. If the first tap switched colors, that switch is reverted and the message cleared.
2. In `clamp(r × zoom × 1.1, 9, 22)`, zoom means screen scale (points per puzzle unit, fit scale times user zoom).
3. Number ink is light-theme muted `#566078` in both themes. Dark muted on paper is 2.2:1 and fails.
4. The gold hint ring gets a navy outer edge so it reaches 3:1 against paper.
5. The dev menu is gated on a build flag (`EXPO_PUBLIC_DEV_MENU`), on for preview builds, off for production. Not `__DEV__`.
6. Region outline `#8A909C` meets 3:1 on paper at hairline width.
7. Swatch digits and canvas numbers cap their font scaling. All other text scales to 200%.
8. Prototype differences: replay plays before the completion modal; auto-advance goes to the next higher unfinished number, wrapping; the "New verses" dot is static; unlock thresholds come from the JSON.
9. Dark `soft` and `softText` come from StyleC dark, verified by the contrast test.
10. M2 workstreams depend only on M1 contracts: `buildBasePicture()` and the sheet layout contract live in M1.

## Folder structure

```
src/app/              Expo Router: _layout, index (Library), passage/[id], settings
src/content/          schema, registry (require.context over content/*.json), load, validate
src/geometry/         polygon, hitTest, viewport (pure)
src/game/             progress, unlock, hint, replay, numberStyle, tapSequence, sheet, shareText,
                      copy (status, hint and canvas summary text) (pure)
src/store/            progress (persisted), settings (persisted), session (memory only)
src/theme/            tokens, ThemeProvider, contrast
src/render/           paths (Skia path cache), basePicture, layout contract
src/features/         coloring (canvas, palette, replay), sheet (verses, tabs, Passage button),
                      library (hero, rows, thumbnails), completion (modal, share, save, print), dev
src/ui/               shared kit: Txt, Button, IconButton, Icon, ModalShell, StatusLine, focus
content/              passages (one JSON file per passage), previews, source
tools/                art pipeline (Python, unchanged)
scripts/              validate-content.ts (Node 22 type stripping)
```

## Store contract

- Persisted per passage: `contentKey`, `order` (region indexes in fill order, the only source of truth for fills), `selected`, `viewport` (zoom and center in puzzle units), `seenSetIndex`, `completedAt`, `completionSeen`, `reflection`.
- Filled bitset and per-color remaining counts are derived in memory.
- Settings: `theme` (system, light, dark), `showMatching` (true), `hasFilledOnce`.
- Session (memory only): sheet state, modal, coach line, hint target, replaying.
- Unlock: a set is unlocked when `filled × 100 ≥ unlockAtPercent × total`. Header percent rounds down.

## Tap resolution order

1. Topmost region under the tap (reverse order). Unfilled and selected color: fill.
2. Else the nearest unfilled region of the selected color with on-screen radius under 8pt, within 10pt: fill.
3. Else a topmost unfilled region of another color: select it and show the coach message.
4. Else nothing.

## Preview path

- Every milestone: a web export deployed to GitHub Pages by GitHub Actions. Open it in Safari on the iPhone.
- The web build cannot verify: native frame rate (60fps), haptics (none on iOS web), VoiceOver and Dynamic Type as they behave natively, Save to Photos, the native print and share sheets, and native gesture feel.
- Native checks need Expo Go on the iPhone with a matching SDK, plus an Expo account and EAS Update from this environment (Expo hosts are blocked here today and need an approval card).
- I verify with lint, typecheck, Jest, the content validator, and Playwright screenshots of the web build.

## Top risks

1. Skia canvas at 371 to 450 regions holding 60fps. Base layer as one recorded picture, numbers drawn per frame in screen space and culled. Fallbacks: freeze numbers during gestures, raster tiers, glyph atlas.
2. No native device loop. Web preview for flow and layout, Expo Go for native checks when available, headless renders and screenshots for my own checks.
3. Gesture arbitration and tap correctness. One pure, tested `resolveTap`; double tap reverts a color switch; forgiving rule can be narrowed with a one-line change.

## Milestones

M1 foundation, M2 three parallel workstreams (coloring, sheet, library and completion), M3 integrate and reduce, M4 blind review. After each: lint, typecheck, tests, and a report of 5 lines or fewer.
