import {
  Canvas,
  Circle,
  createPicture,
  Group,
  Picture,
  Skia,
  useFont,
  type SkSize,
} from '@shopify/react-native-skia';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform, StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { LoadedPassage } from '@/content/load';
import { HINT_MS } from '@/game/hint';
import { isSecondTap, type TapStamp } from '@/game/tapSequence';
import {
  clampViewport,
  clampZoom,
  doubleTapTarget,
  fitScale,
  type Size,
  type Viewport,
} from '@/geometry/viewport';
import { buildBasePicture } from '@/render/basePicture';
import { drawNumbers, type NumberLabels } from '@/render/numbers';
import { getRegionPaths } from '@/render/paths';
import { art } from '@/theme/tokens';
import { numberFontAsset } from '@/theme/fonts';

/** Outline width on screen, in points. */
const OUTLINE_PT = 0.75;
const ANIM_MS = 320;
/** Hint ring: gold stroke over a navy edge, so it reads on paper and on any fill. */
const HINT_RING_PT = 3;
const HINT_EDGE_PT = 6;

export interface PuzzleCanvasHandle {
  /** Animate to a viewport (hint, completion zoom-out). Instant with reduced motion. */
  animateTo(v: Viewport, onDone?: () => void): void;
  getViewport(): Viewport;
  /** Points per puzzle unit at zoom 1 for the current view size. */
  getFitScale(): number;
  getCanvasSize(): Size;
}

export interface PuzzleCanvasProps {
  lp: LoadedPassage;
  filled: Uint8Array;
  selected: number | null;
  showMatching: boolean;
  /** Viewport restored from storage. Read once on mount. */
  initialViewport: Viewport;
  /** A single tap at puzzle point (x, y); scale is points per puzzle unit. */
  /**
   * A tap in puzzle units. `maybeDouble` is true when it follows the last tap closely in time
   * and place; return 'double' to treat it as the second half of a double tap (zoom, no fill).
   */
  onTapPuzzle(x: number, y: number, scale: number, maybeDouble: boolean): 'double' | void;
  /** Second tap of a double tap (after zoom toggles). */
  onDoubleTap?(): void;
  /** Called when a gesture or animation settles. Persist it here. */
  onViewportSettled(v: Viewport): void;
  /** Called once, when the canvas first has a size. */
  onFirstLayout?(): void;
  /** Region to ring in gold for HINT_MS, or null. */
  hintRegion?: number | null;
  /** Draw outlines on unfilled regions (off during the replay). Default true. */
  outlines?: boolean;
  /** Hide the numbers layer (during the replay). */
  hideNumbers?: boolean;
  style?: ViewStyle;
}

export const PuzzleCanvas = forwardRef<PuzzleCanvasHandle, PuzzleCanvasProps>(function PuzzleCanvas(
  {
    lp,
    filled,
    selected,
    showMatching,
    initialViewport,
    onTapPuzzle,
    onDoubleTap,
    onViewportSettled,
    onFirstLayout,
    hintRegion = null,
    outlines = true,
    hideNumbers = false,
    style,
  },
  ref,
) {
  const puzzle: Size = useMemo(
    () => ({ width: lp.geometry.width, height: lp.geometry.height }),
    [lp.geometry.width, lp.geometry.height],
  );
  const reduceMotion = useReducedMotion();
  const paths = useMemo(() => getRegionPaths(lp), [lp]);

  // View size: shared value for worklets, state for JS-side hit testing and outline width.
  const size = useSharedValue<SkSize>({ width: 0, height: 0 });
  const [jsSize, setJsSize] = useState<Size>({ width: 0, height: 0 });
  const laidOut = useRef(false);
  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      size.set({ width, height });
      setJsSize({ width, height });
      if (!laidOut.current && width > 0 && height > 0) {
        laidOut.current = true;
        onFirstLayout?.();
      }
    },
    [onFirstLayout, size],
  );

  const zoom = useSharedValue(initialViewport.zoom);
  const cx = useSharedValue(initialViewport.cx);
  const cy = useSharedValue(initialViewport.cy);
  const [settledZoom, setSettledZoom] = useState(initialViewport.zoom);

  const transform = useDerivedValue(() => {
    const s = fitScale(size.value, puzzle) * zoom.value;
    return {
      scale: s,
      tx: size.value.width / 2 - cx.value * s,
      ty: size.value.height / 2 - cy.value * s,
    };
  });
  const groupTransform = useDerivedValue(() => [
    { translateX: transform.value.tx },
    { translateY: transform.value.ty },
    { scale: transform.value.scale },
  ]);

  // Base layer: re-recorded only when fills, selection, tint or the settled zoom change.
  // The outline width is quantized to 10 percent steps of scale, so the view resizing under
  // the sheet animation does not re-record every frame.
  const settledScale = fitScale(jsSize, puzzle) * settledZoom;
  const scaleStep = settledScale > 0 ? Math.round(Math.log(settledScale) * 10) : null;
  const outlineWidth = scaleStep === null ? 1 : OUTLINE_PT / Math.exp(scaleStep / 10);
  const picture = useMemo(
    () => buildBasePicture(lp, paths, { filled, selected, showMatching, outlineWidth, outlines }),
    [lp, paths, filled, selected, showMatching, outlineWidth, outlines],
  );

  // Numbers layer: drawn per frame in screen space.
  const font = useFont(numberFontAsset, 100);
  const labels: NumberLabels | null = useMemo(() => {
    if (!font) return null;
    const g = lp.geometry;
    const text = Array.from(g.n, (n) => String(n));
    return {
      x: Array.from(g.labelX),
      y: Array.from(g.labelY),
      r: Array.from(g.r),
      n: Array.from(g.n),
      text,
      width100: text.map((t) => font.getTextWidth(t)),
    };
  }, [font, lp]);
  const filledSV = useSharedValue<number[]>(Array.from(filled));
  useEffect(() => {
    filledSV.set(Array.from(filled));
  }, [filled, filledSV]);
  const hideNumbersSV = useSharedValue(hideNumbers);
  useEffect(() => {
    hideNumbersSV.set(hideNumbers);
  }, [hideNumbers, hideNumbersSV]);
  const numberPaint = useMemo(() => {
    const p = Skia.Paint();
    p.setAntiAlias(true);
    p.setColor(Skia.Color(art.numberInk));
    return p;
  }, []);

  // Hint ring around one region's number, in screen space. Fades out over HINT_MS.
  const hint = useSharedValue<{ x: number; y: number; r: number } | null>(null);
  const hintAlpha = useSharedValue(0);
  useEffect(() => {
    if (hintRegion === null) {
      hint.set(null);
      hintAlpha.set(0);
      return;
    }
    const g = lp.geometry;
    hint.set({ x: g.labelX[hintRegion]!, y: g.labelY[hintRegion]!, r: g.r[hintRegion]! });
    if (reduceMotion) {
      hintAlpha.set(1);
    } else {
      hintAlpha.set(
        withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1, { duration: HINT_MS * 0.6 }),
          withTiming(0, { duration: HINT_MS * 0.4, easing: Easing.out(Easing.quad) }),
        ),
      );
    }
  }, [hintRegion, hint, hintAlpha, lp, reduceMotion]);
  const ringX = useDerivedValue(() => {
    const h = hint.value;
    return h ? h.x * transform.value.scale + transform.value.tx : -100;
  });
  const ringY = useDerivedValue(() => {
    const h = hint.value;
    return h ? h.y * transform.value.scale + transform.value.ty : -100;
  });
  const ringR = useDerivedValue(() => {
    const h = hint.value;
    return h ? Math.max(h.r * transform.value.scale, 10) + 6 : 0;
  });
  const ringOpacity = useDerivedValue(() => (hint.value ? hintAlpha.value : 0));

  const numbers = useDerivedValue(() => {
    const t = transform.value;
    const f = filledSV.value;
    const hidden = hideNumbersSV.value;
    return createPicture((canvas) => {
      if (hidden || !font || !labels) return;
      drawNumbers(
        canvas,
        labels,
        f,
        t.scale,
        t.tx,
        t.ty,
        size.value.width,
        size.value.height,
        font,
        numberPaint,
      );
    });
  });

  // Settling: persist the viewport and re-record outlines for the new zoom.
  const settle = useCallback(
    (v: Viewport) => {
      setSettledZoom(v.zoom);
      onViewportSettled(v);
    },
    [onViewportSettled],
  );

  const animateTo = useCallback(
    (target: Viewport, onDone?: () => void) => {
      const v = clampViewport(target, size.value, puzzle);
      const finish = () => {
        settle(v);
        onDone?.();
      };
      if (reduceMotion) {
        zoom.set(v.zoom);
        cx.set(v.cx);
        cy.set(v.cy);
        finish();
        return;
      }
      const cfg = { duration: ANIM_MS, easing: Easing.out(Easing.cubic) };
      zoom.set(withTiming(v.zoom, cfg));
      cx.set(withTiming(v.cx, cfg));
      cy.set(
        withTiming(v.cy, cfg, (done) => {
          if (done) scheduleOnRN(finish);
        }),
      );
    },
    [cx, cy, puzzle, reduceMotion, settle, size, zoom],
  );

  useImperativeHandle(
    ref,
    () => ({
      animateTo,
      getViewport: () => ({ zoom: zoom.get(), cx: cx.get(), cy: cy.get() }),
      getFitScale: () => fitScale(size.get(), puzzle),
      getCanvasSize: () => size.get(),
    }),
    [animateTo, cx, cy, puzzle, size, zoom],
  );

  // Gestures. Pinch zooms around the focal point; one finger pans; taps act immediately.
  const start = useSharedValue({ zoom: 1, px: 0, py: 0 });
  const lastTap = useRef<TapStamp | null>(null);
  // Time of the last finger down, from the touch event itself. A fill can keep the JS thread
  // busy for a while, so the second tap of a double tap may be handled late; timing taps by
  // when the handler runs would then miss the double tap.
  const lastDownAt = useRef<number | null>(null);
  const onTouchDown = useCallback((e: { timeStamp?: number; nativeEvent?: unknown }) => {
    lastDownAt.current = downTime(e);
  }, []);
  const handleTap = useCallback(
    (x: number, y: number) => {
      const t = lastDownAt.current ?? Date.now();
      lastDownAt.current = null;
      const stamp = { t, x, y };
      const maybeDouble = isSecondTap(lastTap.current, stamp);
      const s = fitScale(size.value, puzzle) * zoom.value;
      if (s <= 0) return;
      const tx = size.value.width / 2 - cx.value * s;
      const ty = size.value.height / 2 - cy.value * s;
      if (onTapPuzzle((x - tx) / s, (y - ty) / s, s, maybeDouble) === 'double') {
        lastTap.current = null;
        const current = { zoom: zoom.value, cx: cx.value, cy: cy.value };
        animateTo(doubleTapTarget(current, x, y, size.value, puzzle));
        onDoubleTap?.();
        return;
      }
      lastTap.current = stamp;
    },
    [animateTo, cx, cy, onDoubleTap, onTapPuzzle, puzzle, size, zoom],
  );

  // Built once per callback change, not on every render (fills re-render this component).
  const gesture = useMemo(() => {
    const pinch = Gesture.Pinch()
      .onStart((e) => {
        const s = fitScale(size.value, puzzle) * zoom.value;
        const tx = size.value.width / 2 - cx.value * s;
        const ty = size.value.height / 2 - cy.value * s;
        start.value = { zoom: zoom.value, px: (e.focalX - tx) / s, py: (e.focalY - ty) / s };
      })
      .onUpdate((e) => {
        const z = clampZoom(start.value.zoom * e.scale);
        const s = fitScale(size.value, puzzle) * z;
        const v = clampViewport(
          {
            zoom: z,
            cx: start.value.px - (e.focalX - size.value.width / 2) / s,
            cy: start.value.py - (e.focalY - size.value.height / 2) / s,
          },
          size.value,
          puzzle,
        );
        zoom.value = v.zoom;
        cx.value = v.cx;
        cy.value = v.cy;
      })
      .onEnd(() => {
        scheduleOnRN(settle, { zoom: zoom.value, cx: cx.value, cy: cy.value });
      });

    const pan = Gesture.Pan()
      .maxPointers(1)
      .minDistance(8)
      .onChange((e) => {
        const s = fitScale(size.value, puzzle) * zoom.value;
        const v = clampViewport(
          { zoom: zoom.value, cx: cx.value - e.changeX / s, cy: cy.value - e.changeY / s },
          size.value,
          puzzle,
        );
        cx.value = v.cx;
        cy.value = v.cy;
      })
      .onEnd(() => {
        scheduleOnRN(settle, { zoom: zoom.value, cx: cx.value, cy: cy.value });
      });

    const tap = Gesture.Tap()
      .maxDuration(250)
      .maxDistance(8)
      .runOnJS(true)
      .onEnd((e, success) => {
        if (success) handleTap(e.x, e.y);
      });

    return Gesture.Simultaneous(pinch, pan, tap);
  }, [cx, cy, handleTap, puzzle, settle, size, start, zoom]);

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={[styles.fill, webNoTouchScroll, style]}
        onLayout={onLayout}
        {...(Platform.OS === 'web'
          ? { onPointerDown: onTouchDown }
          : { onTouchStart: onTouchDown })}
        collapsable={false}
      >
        <Canvas style={styles.fill}>
          <Group transform={groupTransform}>
            <Picture picture={picture} />
          </Group>
          <Picture picture={numbers} />
          <Group opacity={ringOpacity}>
            <Circle
              cx={ringX}
              cy={ringY}
              r={ringR}
              style="stroke"
              strokeWidth={HINT_EDGE_PT}
              color={art.hintEdge}
            />
            <Circle
              cx={ringX}
              cy={ringY}
              r={ringR}
              style="stroke"
              strokeWidth={HINT_RING_PT}
              color={art.hintRing}
            />
          </Group>
        </Canvas>
      </View>
    </GestureDetector>
  );
});

/** On web, stop the browser from scrolling or zooming the page while the user pans the art. */
/**
 * When the finger went down, in Date.now() time where the platform allows it. On web the DOM
 * timeStamp counts from performance.timeOrigin. On native the event timestamp uses its own
 * clock; Date.now() is the fallback for both, and a mixed pair just reads as two single taps.
 */
function downTime(e: { timeStamp?: number; nativeEvent?: unknown }): number | null {
  if (Platform.OS === 'web') {
    const t = e.timeStamp;
    const origin = typeof performance !== 'undefined' ? performance.timeOrigin : undefined;
    return typeof t === 'number' && t > 0 && typeof origin === 'number' ? origin + t : null;
  }
  const t = (e.nativeEvent as { timestamp?: number } | undefined)?.timestamp;
  return typeof t === 'number' && t > 0 ? t : null;
}

const webNoTouchScroll =
  Platform.OS === 'web' ? ({ touchAction: 'none' } as unknown as ViewStyle) : null;

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
