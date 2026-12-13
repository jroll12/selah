import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import type { LoadedPassage } from '@/content/load';
import { unfinishedColors } from '@/game/progress';
import { inkOn } from '@/theme/contrast';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, swatch } from '@/theme/tokens';
import { tabKeyProps } from '@/ui/tablistKeys';
import { ProgressRing } from './ProgressRing';

/** Gap between the swatch and its progress ring, and the ring's stroke. */
const RING_GAP = 2;
const RING_STROKE = 3;
const RING_SIZE = swatch.selectedSize + 2 * (RING_GAP + RING_STROKE);
const SLOT = RING_SIZE + 6;
/** A finished color shows its check this long, then collapses out of the strip. */
const CHECK_MS = 900;
const COLLAPSE_MS = 220;

export interface PaletteStripProps {
  lp: LoadedPassage;
  remaining: Uint16Array;
  selected: number | null;
  onSelect(n: number): void;
}

/**
 * Colors that still have unfilled regions, in number order, each with a thin progress ring.
 * The selected swatch is larger, with a full accent ring under its progress, and kept in view.
 * A color that just finished shows a check, then collapses out of the strip.
 */
export function PaletteStrip({ lp, remaining, selected, onSelect }: PaletteStripProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const totals = useMemo(() => {
    const t = new Map<number, number>();
    for (const [n, list] of lp.geometry.byColor) t.set(n, list.length);
    return t;
  }, [lp]);
  const list = useMemo(() => unfinishedColors(lp.geometry.paletteNs, remaining), [lp, remaining]);

  // Colors that finished since the last render stay a moment to show their check.
  const [prevRemaining, setPrevRemaining] = useState(remaining);
  const [finishing, setFinishing] = useState<number[]>([]);
  if (prevRemaining !== remaining) {
    setPrevRemaining(remaining);
    const newly = lp.geometry.paletteNs.filter(
      (n) => (prevRemaining[n] ?? 0) > 0 && (remaining[n] ?? 0) === 0,
    );
    const stillDone = finishing.filter((n) => (remaining[n] ?? 0) === 0);
    if (newly.length > 0 || stillDone.length !== finishing.length) {
      setFinishing([...stillDone, ...newly]);
    }
  }
  useEffect(() => {
    if (finishing.length === 0) return;
    const done = finishing;
    const t = setTimeout(
      () => setFinishing((f) => f.filter((n) => !done.includes(n))),
      CHECK_MS + (reduceMotion ? 0 : COLLAPSE_MS),
    );
    return () => clearTimeout(t);
  }, [finishing, reduceMotion]);

  const shown = useMemo(
    () => [...list, ...finishing.filter((n) => !list.includes(n))].sort((a, b) => a - b),
    [list, finishing],
  );

  const scroller = useRef<ScrollViewInstance>(null);
  const width = useRef(0);
  // Scroll target uses the final layout (finished colors excluded).
  const index = selected === null ? -1 : list.indexOf(selected);
  useEffect(() => {
    if (index < 0 || width.current === 0) return;
    const x = Math.max(0, index * SLOT + SLOT / 2 - width.current / 2);
    scroller.current?.scrollTo({ x, animated: !reduceMotion });
  }, [index, list.length, reduceMotion]);

  const onLayout = (e: LayoutChangeEvent) => {
    width.current = e.nativeEvent.layout.width;
  };

  // Keyboard (web): the strip is one Tab stop; arrow keys move between colors.
  const tabStop = selected !== null && list.includes(selected) ? selected : list[0];

  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={onLayout}
      contentContainerStyle={styles.content}
      accessibilityRole="tablist"
      accessibilityLabel="Colors"
    >
      {shown.map((n) => {
        const hex = lp.colors.get(n) ?? '#000000';
        const total = totals.get(n) ?? 0;
        const left = remaining[n] ?? 0;
        const done = left === 0;
        const on = n === selected && !done;
        const size = on ? swatch.selectedSize : swatch.size;
        const ringSize = size + 2 * (RING_GAP + RING_STROKE);
        const ink = inkOn(hex);
        const label = done
          ? `Color ${n}, done`
          : `Color ${n}, ${left} ${left === 1 ? 'area' : 'areas'} left`;
        return (
          <Slot key={n} collapsing={done} reduceMotion={reduceMotion}>
            <Pressable
              {...(done ? null : tabKeyProps(list, n, n === tabStop, onSelect))}
              accessibilityRole="tab"
              accessibilityLabel={label}
              aria-selected={on}
              aria-disabled={done}
              disabled={done}
              onPress={() => onSelect(n)}
              style={[styles.hit, { width: ringSize, height: ringSize }]}
            >
              <View style={StyleSheet.absoluteFill}>
                <ProgressRing
                  size={ringSize}
                  stroke={RING_STROKE}
                  progress={total > 0 ? (total - left) / total : 0}
                  color={on ? colors.primary : colors.muted}
                  // The selected swatch gets a full accent ring, visible even at 0 progress.
                  track={on ? colors.accent : colors.line}
                />
              </View>
              <View
                style={[
                  styles.swatch,
                  { width: size, height: size, backgroundColor: hex, borderColor: colors.line },
                ]}
              >
                {done ? (
                  <CheckMark color={ink} />
                ) : (
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.num, { color: ink, fontSize: on ? 19 : 17 }]}
                  >
                    {n}
                  </Text>
                )}
              </View>
            </Pressable>
          </Slot>
        );
      })}
    </ScrollView>
  );
}

/** One strip slot. When its color finishes it waits CHECK_MS, then shrinks to nothing. */
function Slot({
  collapsing,
  reduceMotion,
  children,
}: {
  collapsing: boolean;
  reduceMotion: boolean;
  children: React.ReactNode;
}) {
  const k = useSharedValue(1);
  useEffect(() => {
    if (collapsing && !reduceMotion) {
      k.set(withDelay(CHECK_MS, withTiming(0, { duration: COLLAPSE_MS })));
    } else {
      k.set(1);
    }
  }, [collapsing, reduceMotion, k]);
  const style = useAnimatedStyle(() => ({
    width: SLOT * k.get(),
    opacity: k.get(),
    transform: [{ scale: k.get() }],
  }));
  return <Animated.View style={[styles.slot, style]}>{children}</Animated.View>;
}

/** A check drawn with two borders, so no canvas or icon font is needed. */
function CheckMark({ color }: { color: string }) {
  return (
    <View
      style={[styles.check, { borderColor: color }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 8, alignItems: 'center', minHeight: RING_SIZE + 10 },
  slot: { width: SLOT, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  hit: { alignItems: 'center', justifyContent: 'center' },
  swatch: { borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.uiBold },
  check: {
    width: 12,
    height: 22,
    borderRightWidth: 3.5,
    borderBottomWidth: 3.5,
    transform: [{ translateY: -2 }, { rotate: '45deg' }],
  },
});
