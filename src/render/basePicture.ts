import { PaintStyle, Skia, type SkPath, type SkPicture } from '@shopify/react-native-skia';
import type { LoadedPassage } from '../content/load';
import { art } from '../theme/tokens';

export interface BasePictureOptions {
  /** 1 when region i is filled. */
  filled: Uint8Array;
  /** Selected palette number, or null when none (complete, replay, thumbnails). */
  selected: number | null;
  /** Static light tint on unfilled regions of the selected color. */
  showMatching: boolean;
  /** Outline width in puzzle units. Pass (desired points / screen scale) to keep outlines thin. */
  outlineWidth: number;
  /** Draw outlines on unfilled regions. Off for the finished art and the replay. */
  outlines?: boolean;
}

/**
 * Records the paper, fills, outlines and matching tint into one picture in puzzle units.
 * Pan and zoom only transform this picture; it is re-recorded when fills or selection change.
 * Shared by the coloring canvas, Library thumbnails, the replay and the Save snapshot.
 */
export function buildBasePicture(
  lp: LoadedPassage,
  paths: SkPath[],
  o: BasePictureOptions,
): SkPicture {
  const { width, height } = lp.geometry;
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height));

  const fill = Skia.Paint();
  fill.setAntiAlias(true);
  fill.setStyle(PaintStyle.Fill);

  // Same-color hairline on filled regions hides anti-aliasing seams between neighbors.
  const seam = Skia.Paint();
  seam.setAntiAlias(true);
  seam.setStyle(PaintStyle.Stroke);
  seam.setStrokeWidth(o.outlineWidth);

  const outline = Skia.Paint();
  outline.setAntiAlias(true);
  outline.setStyle(PaintStyle.Stroke);
  outline.setStrokeWidth(o.outlineWidth);
  outline.setColor(Skia.Color(art.outline));

  const paper = Skia.Color(art.paper);
  const tint = Skia.Color(art.matchTint);
  const colorCache = new Map<number, ReturnType<typeof Skia.Color>>();
  const colorOf = (n: number) => {
    let c = colorCache.get(n);
    if (!c) {
      c = Skia.Color(lp.colors.get(n) ?? '#000000');
      colorCache.set(n, c);
    }
    return c;
  };

  const bg = Skia.Paint();
  bg.setColor(paper);
  canvas.drawRect(Skia.XYWHRect(0, 0, width, height), bg);

  const drawOutlines = o.outlines ?? true;
  for (let i = 0; i < lp.geometry.count; i++) {
    const path = paths[i]!;
    const n = lp.geometry.n[i]!;
    if (o.filled[i]) {
      const c = colorOf(n);
      fill.setColor(c);
      seam.setColor(c);
      canvas.drawPath(path, fill);
      canvas.drawPath(path, seam);
    } else {
      fill.setColor(o.showMatching && n === o.selected ? tint : paper);
      canvas.drawPath(path, fill);
      if (drawOutlines) canvas.drawPath(path, outline);
    }
  }
  return recorder.finishRecordingAsPicture();
}

/** Fill state for the first k regions of a fill order (used by the replay). */
export function filledFromOrder(count: number, order: readonly number[], k: number): Uint8Array {
  const filled = new Uint8Array(count);
  const end = Math.min(k, order.length);
  for (let j = 0; j < end; j++) filled[order[j]!] = 1;
  return filled;
}
