/**
 * Viewport math for the puzzle canvas. All functions are worklets so gestures
 * can run them on the UI thread. Persisted state is zoom plus the center point
 * in puzzle units, so it survives screen size and orientation changes.
 */

const ZOOM = { min: 1, max: 8, doubleTap: 3 } as const;

export interface Viewport {
  /** 1 is fit to screen, up to 8. */
  zoom: number;
  /** Center of the view in puzzle units. */
  cx: number;
  cy: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Transform {
  scale: number;
  tx: number;
  ty: number;
}

export function fitViewport(puzzle: Size): Viewport {
  'worklet';
  return { zoom: 1, cx: puzzle.width / 2, cy: puzzle.height / 2 };
}

/** Points per puzzle unit when the whole puzzle fits the canvas. */
export function fitScale(canvas: Size, puzzle: Size): number {
  'worklet';
  if (canvas.width <= 0 || canvas.height <= 0) return 0;
  return Math.min(canvas.width / puzzle.width, canvas.height / puzzle.height);
}

/**
 * Zoom for the first view of a fresh drawing: enough to fill the canvas (cover), kept between
 * 1.5 and 3 so numbers are readable but the picture still has context.
 */
export function firstViewZoom(canvas: Size, puzzle: Size): number {
  const fit = fitScale(canvas, puzzle);
  if (fit <= 0) return 1;
  const cover = Math.max(canvas.width / puzzle.width, canvas.height / puzzle.height);
  return Math.min(3, Math.max(1.5, cover / fit));
}

export function clampZoom(zoom: number): number {
  'worklet';
  return Math.min(ZOOM.max, Math.max(ZOOM.min, zoom));
}

/** Keeps the puzzle covering the view when zoomed in, and centered when it is smaller. */
export function clampViewport(v: Viewport, canvas: Size, puzzle: Size): Viewport {
  'worklet';
  const zoom = clampZoom(v.zoom);
  const scale = fitScale(canvas, puzzle) * zoom;
  if (scale <= 0) return { zoom, cx: puzzle.width / 2, cy: puzzle.height / 2 };
  const halfW = canvas.width / (2 * scale);
  const halfH = canvas.height / (2 * scale);
  const cx =
    halfW * 2 >= puzzle.width
      ? puzzle.width / 2
      : Math.min(puzzle.width - halfW, Math.max(halfW, v.cx));
  const cy =
    halfH * 2 >= puzzle.height
      ? puzzle.height / 2
      : Math.min(puzzle.height - halfH, Math.max(halfH, v.cy));
  return { zoom, cx, cy };
}

export function toTransform(v: Viewport, canvas: Size, puzzle: Size): Transform {
  'worklet';
  const scale = fitScale(canvas, puzzle) * v.zoom;
  return { scale, tx: canvas.width / 2 - v.cx * scale, ty: canvas.height / 2 - v.cy * scale };
}

export function screenToPuzzle(t: Transform, sx: number, sy: number): { x: number; y: number } {
  'worklet';
  return { x: (sx - t.tx) / t.scale, y: (sy - t.ty) / t.scale };
}

export function puzzleToScreen(t: Transform, x: number, y: number): { x: number; y: number } {
  'worklet';
  return { x: x * t.scale + t.tx, y: y * t.scale + t.ty };
}

/** New viewport after zooming to newZoom while the puzzle point under (fx, fy) stays put. */
export function zoomAround(
  v: Viewport,
  newZoom: number,
  fx: number,
  fy: number,
  canvas: Size,
  puzzle: Size,
): Viewport {
  'worklet';
  const before = toTransform(v, canvas, puzzle);
  const p = screenToPuzzle(before, fx, fy);
  const zoom = clampZoom(newZoom);
  const scale = fitScale(canvas, puzzle) * zoom;
  return clampViewport(
    {
      zoom,
      cx: p.x - (fx - canvas.width / 2) / scale,
      cy: p.y - (fy - canvas.height / 2) / scale,
    },
    canvas,
    puzzle,
  );
}

/** Pans by a screen-space delta. */
export function panBy(v: Viewport, dx: number, dy: number, canvas: Size, puzzle: Size): Viewport {
  'worklet';
  const scale = fitScale(canvas, puzzle) * v.zoom;
  return clampViewport(
    { zoom: v.zoom, cx: v.cx - dx / scale, cy: v.cy - dy / scale },
    canvas,
    puzzle,
  );
}

/** Double tap toggles between fit and 3x at the tap point. */
export function doubleTapTarget(
  v: Viewport,
  sx: number,
  sy: number,
  canvas: Size,
  puzzle: Size,
): Viewport {
  'worklet';
  if (v.zoom > 1.01) return fitViewport(puzzle);
  return zoomAround(v, ZOOM.doubleTap, sx, sy, canvas, puzzle);
}
