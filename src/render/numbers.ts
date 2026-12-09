import type { SkCanvas, SkFont, SkPaint } from '@shopify/react-native-skia';
import { numberStyle } from '../game/numberStyle';

/** Plain arrays (not typed arrays) so they copy cleanly to the UI thread. */
export interface NumberLabels {
  x: number[];
  y: number[];
  r: number[];
  n: number[];
  text: string[];
  /** Text width of each label at font size 100, measured once. */
  width100: number[];
}

/**
 * Draws region numbers in screen space for one frame, culled to the view and to regions
 * whose on-screen radius is at least 6pt. Runs on the UI thread inside createPicture.
 */
export function drawNumbers(
  canvas: SkCanvas,
  labels: NumberLabels,
  filled: number[],
  scale: number,
  tx: number,
  ty: number,
  viewW: number,
  viewH: number,
  font: SkFont,
  paint: SkPaint,
): void {
  'worklet';
  const count = labels.n.length;
  for (let i = 0; i < count; i++) {
    if (filled[i]) continue;
    const st = numberStyle(labels.r[i]!, scale);
    if (!st.visible) continue;
    const sx = labels.x[i]! * scale + tx;
    const sy = labels.y[i]! * scale + ty;
    if (
      sx < -st.fontSize ||
      sy < -st.fontSize ||
      sx > viewW + st.fontSize ||
      sy > viewH + st.fontSize
    )
      continue;
    font.setSize(st.fontSize);
    const w = (labels.width100[i]! * st.fontSize) / 100;
    paint.setAlphaf(st.opacity);
    canvas.drawText(labels.text[i]!, sx - w / 2, sy + st.fontSize * 0.36, paint, font);
  }
}
