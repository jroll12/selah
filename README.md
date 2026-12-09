# Selah

Color a Bible illustration by number. Verses unlock in short sets as you go.

Expo (SDK 58), React Native, TypeScript. The puzzle canvas is drawn with Skia. Progress is stored on the device only.

## Run it

```bash
npm install
npm start          # Expo dev server (press w for web)
npm run web        # web in a browser
```

Checks (the same ones CI runs):

```bash
npm run lint
npm run typecheck
npm run format:check
npm run validate-content
npm test
```

## Preview on a phone

Every push to `main` or a `claude/*` branch builds the web version and publishes it to GitHub Pages (workflow `web-preview.yml`), once Pages is enabled for the repo with "GitHub Actions" as the source. Open the Pages URL in Safari or Chrome on the phone. Add it to the home screen for a full-screen view.

The web preview includes a dev menu ("Dev" in the drawing header) with "Fill all but the last 5 areas" and a frame meter. Production builds hide it.

The web preview does not show native performance, haptics, native VoiceOver and Dynamic Type behavior, Save to Photos, or the native print and share sheets. Those need a native build (Expo Go or an EAS build).

## Add a passage

1. Make the puzzle from an illustration (Python 3, `pip install -r tools/requirements.txt`):

   ```bash
   python3 tools/make_puzzle.py art.png out/ --colors 70 --id <id> --title "<title>"
   ```

2. Create `content/<id>.json` with the passage fields (see `content/psalm-23.json`), copy `palette` and `regions` from the pipeline output, and add the verse `sets`. The last set unlocks at 100.
3. Run `npm run validate-content`. It checks: 60 to 80 colors, 250 to 500 regions, every region number in the palette and every color used, every label inside its region, set percents going up to 100.

Every top-level JSON file in `content/` is loaded as a passage. No code change is needed.

## Layout

- `src/app`: screens (Expo Router)
- `src/content`: schema types, passage registry, loader, validator
- `src/geometry`, `src/game`: pure logic (hit testing, viewport, unlocks, hints), unit tested
- `src/store`: Zustand stores (progress and settings persist locally)
- `src/render`: Skia picture building shared by the canvas, thumbnails and snapshots
- `src/features`: coloring (canvas, palette, replay), sheet (verses and Reflect), library, completion (modal, Save, Print, share), dev tools
- `src/ui`: shared kit (text, buttons, icons, modal shell, status line, focus helpers)
- `tools`: art pipeline (Python)

See `PLAN.md` for the approved plan and `PROMPT.md` for the full spec.
