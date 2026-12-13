// Usability test driver for the Selah web build. One call runs a list of steps in a
// persistent phone-sized browser profile, so state (progress, settings) survives between calls.
//
// Usage: node ut/drive.cjs <profileName> '<json steps>'
// Steps (JSON array), each one of:
//   {"goto": "/"}                       open a path on the local build
//   {"tap": [x, y]}                     one finger tap at screen point (CSS px)
//   {"doubletap": [x, y]}
//   {"tapText": "Start"}                tap the first visible element whose text or label matches exactly
//   {"pinch": [cx, cy, scale]}          two finger pinch around a point; scale > 1 zooms in
//   {"drag": [x1, y1, x2, y2]}          one finger drag (pan, or swipe a sheet)
//   {"type": "some words"}              type into the focused field
//   {"key": "Tab"}                      press a key (Tab, Enter, Escape, Shift+Tab ...)
//   {"wait": 800}                       wait in ms
//   {"shot": "name"}                    screenshot to ut/shots/<profile>/<name>.png
//   {"text": true}                      print visible text of the page
//   {"controls": true}                  print every button, link, tab, switch and field with its label and box
//   {"focus": true}                     print the focused element's role, label and box
//   {"theme": "dark"}                   emulate system color scheme (light or dark) for later steps
// Viewport is 390 x 844 (iPhone 13 size) with touch.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE = process.env.SELAH_URL || 'http://localhost:4321';
const [profile, stepsJson] = process.argv.slice(2);
if (!profile || !stepsJson) {
  console.error("usage: node ut/drive.cjs <profile> '<json steps>'");
  process.exit(2);
}
const root = path.join(__dirname);
const shotDir = path.join(root, 'shots', profile);
fs.mkdirSync(shotDir, { recursive: true });
const stateFile = path.join(root, 'profiles', profile + '.json');
fs.mkdirSync(path.dirname(stateFile), { recursive: true });

(async () => {
  const steps = JSON.parse(stepsJson);
  const saved = fs.existsSync(stateFile)
    ? JSON.parse(fs.readFileSync(stateFile, 'utf8'))
    : { url: '/', theme: 'light', textScale: 1, storage: {} };
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
    colorScheme: saved.theme,
  });
  await ctx.addInitScript((s) => {
    if (!sessionStorage.getItem('__restored')) {
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
      sessionStorage.setItem('__restored', '1');
    }
  }, saved.storage);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const cdp = await ctx.newCDPSession(page);
  const applyScale = async () => {
    if (saved.textScale !== 1)
      await page
        .addStyleTag({ content: `html{font-size:${16 * saved.textScale}px}` })
        .catch(() => {});
  };
  await page.goto(BASE + saved.url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await applyScale();

  const touch = (type, pts) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })),
    });
  for (const s of steps) {
    try {
      if (s.goto !== undefined) {
        await page.goto(BASE + s.goto, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1500);
        await applyScale();
      } else if (s.tap) {
        await page.touchscreen.tap(s.tap[0], s.tap[1]);
        await page.waitForTimeout(350);
      } else if (s.doubletap) {
        await page.touchscreen.tap(...s.doubletap);
        await page.waitForTimeout(90);
        await page.touchscreen.tap(...s.doubletap);
        await page.waitForTimeout(700);
      } else if (s.tapText) {
        const loc = page
          .getByText(s.tapText, { exact: true })
          .or(page.getByLabel(s.tapText, { exact: true }))
          .filter({ visible: true })
          .first();
        const box = await loc.boundingBox();
        if (!box) {
          console.log(`tapText: no visible "${s.tapText}"`);
          continue;
        }
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(450);
      } else if (s.pinch) {
        const [cx, cy, sc] = s.pinch;
        const d0 = 40,
          d1 = 40 * sc,
          n = 12;
        await touch('touchStart', [
          [cx - d0, cy],
          [cx + d0, cy],
        ]);
        for (let i = 1; i <= n; i++) {
          const d = d0 + ((d1 - d0) * i) / n;
          await touch('touchMove', [
            [cx - d, cy],
            [cx + d, cy],
          ]);
          await page.waitForTimeout(16);
        }
        await touch('touchEnd', []);
        await page.waitForTimeout(500);
      } else if (s.drag) {
        const [x1, y1, x2, y2] = s.drag;
        const n = 14;
        await touch('touchStart', [[x1, y1]]);
        for (let i = 1; i <= n; i++) {
          await touch('touchMove', [[x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]]);
          await page.waitForTimeout(16);
        }
        await touch('touchEnd', []);
        await page.waitForTimeout(500);
      } else if (s.type !== undefined) {
        await page.keyboard.type(s.type, { delay: 15 });
      } else if (s.key) {
        await page.keyboard.press(s.key);
        await page.waitForTimeout(250);
      } else if (s.wait) {
        await page.waitForTimeout(s.wait);
      } else if (s.shot) {
        const p = path.join(shotDir, s.shot + '.png');
        await page.screenshot({ path: p });
        console.log('shot: ' + p);
      } else if (s.text) {
        console.log('--- visible text ---\n' + (await page.innerText('body')).trim() + '\n---');
      } else if (s.controls) {
        const items = await page.evaluate(() => {
          const sel =
            'button,a,input,textarea,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=slider],[role=adjustable],[role=img][aria-label]';
          return [...document.querySelectorAll(sel)]
            .map((el) => {
              const r = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              if (
                r.width === 0 ||
                r.height === 0 ||
                cs.visibility === 'hidden' ||
                cs.display === 'none'
              )
                return null;
              if (r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) {
                window.__off = (window.__off || 0) + 1;
                return null;
              }
              const role = el.getAttribute('role') || el.tagName.toLowerCase();
              const label =
                el.getAttribute('aria-label') ||
                el.innerText?.trim().replace(/\s+/g, ' ').slice(0, 60) ||
                el.getAttribute('placeholder') ||
                '';
              const state = ['aria-selected', 'aria-checked', 'aria-disabled', 'aria-expanded']
                .filter((a) => el.hasAttribute(a))
                .map((a) => a.slice(5) + '=' + el.getAttribute(a))
                .join(' ');
              return `${role} "${label}" ${state} @ ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
            })
            .filter(Boolean);
        });
        const off = await page.evaluate(() => {
          const n = window.__off || 0;
          window.__off = 0;
          return n;
        });
        console.log(
          '--- controls on screen ---\n' +
            items.join('\n') +
            (off ? `\n(${off} more off screen, scroll to reach them)` : '') +
            '\n---',
        );
      } else if (s.focus) {
        console.log(
          'focus: ' +
            (await page.evaluate(() => {
              const el = document.activeElement;
              if (!el || el === document.body) return 'body (nothing focused)';
              const r = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              return `${el.getAttribute('role') || el.tagName.toLowerCase()} "${el.getAttribute('aria-label') || el.innerText?.trim().slice(0, 60) || ''}" @ ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)} outline=${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`;
            })),
        );
      } else if (s.theme) {
        saved.theme = s.theme;
        await page.emulateMedia({ colorScheme: s.theme });
        await page.waitForTimeout(400);
      } else console.log('unknown step ' + JSON.stringify(s));
    } catch (e) {
      console.log('step failed ' + JSON.stringify(s) + ': ' + String(e).split('\n')[0]);
    }
  }
  saved.url = new URL(page.url()).pathname;
  saved.storage = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  fs.writeFileSync(stateFile, JSON.stringify(saved));
  if (errors.length) console.log('page errors: ' + errors.join(' | '));
  console.log('now at: ' + saved.url);
  await browser.close();
})();
