import {
  clampViewport,
  doubleTapTarget,
  firstViewZoom,
  fitScale,
  fitViewport,
  panBy,
  puzzleToScreen,
  screenToPuzzle,
  toTransform,
  zoomAround,
} from '../geometry/viewport';

const puzzle = { width: 1200, height: 1000 };
const canvas = { width: 360, height: 300 };

describe('viewport', () => {
  it('fits the whole puzzle at zoom 1', () => {
    expect(fitScale(canvas, puzzle)).toBeCloseTo(0.3);
    const t = toTransform(fitViewport(puzzle), canvas, puzzle);
    expect(puzzleToScreen(t, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(puzzleToScreen(t, 1200, 1000).x).toBeCloseTo(360);
  });

  it('opens a fresh drawing zoomed to cover the canvas, between 1.5 and 3', () => {
    // A tall phone card (366 x 654) and a 1200 x 1000 puzzle: cover / fit is about 2.1.
    expect(firstViewZoom({ width: 366, height: 654 }, puzzle)).toBeCloseTo(
      654 / 1000 / (366 / 1200),
    );
    // Same aspect as the puzzle: cover equals fit, so the floor of 1.5 applies.
    expect(firstViewZoom(canvas, puzzle)).toBe(1.5);
    // A very thin canvas: capped at 3.
    expect(firstViewZoom({ width: 100, height: 900 }, puzzle)).toBe(3);
    expect(firstViewZoom({ width: 0, height: 0 }, puzzle)).toBe(1);
  });

  it('clamps zoom between 1 and 8', () => {
    expect(clampViewport({ zoom: 20, cx: 600, cy: 500 }, canvas, puzzle).zoom).toBe(8);
    expect(clampViewport({ zoom: 0.2, cx: 600, cy: 500 }, canvas, puzzle).zoom).toBe(1);
  });

  it('keeps the puzzle point under the pinch focal point', () => {
    const v = fitViewport(puzzle);
    const before = screenToPuzzle(toTransform(v, canvas, puzzle), 100, 80);
    const next = zoomAround(v, 4, 100, 80, canvas, puzzle);
    const after = screenToPuzzle(toTransform(next, canvas, puzzle), 100, 80);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it('does not pan past the edges', () => {
    const v = zoomAround(fitViewport(puzzle), 2, 180, 150, canvas, puzzle);
    const moved = panBy(v, 10000, 10000, canvas, puzzle);
    const t = toTransform(moved, canvas, puzzle);
    expect(puzzleToScreen(t, 0, 0).x).toBeCloseTo(0);
    expect(puzzleToScreen(t, 0, 0).y).toBeCloseTo(0);
  });

  it('double tap goes to 3x at the tap point, then back to fit', () => {
    const v = fitViewport(puzzle);
    const zoomed = doubleTapTarget(v, 120, 100, canvas, puzzle);
    expect(zoomed.zoom).toBe(3);
    expect(doubleTapTarget(zoomed, 10, 10, canvas, puzzle)).toEqual(fitViewport(puzzle));
  });
});
