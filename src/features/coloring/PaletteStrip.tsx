import { useEffect, useMemo, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import type { LoadedPassage } from '@/content/load';
import { unfinishedColors } from '@/game/progress';
import { inkOn } from '@/theme/contrast';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, swatch } from '@/theme/tokens';

const GAP = 10;
const SLOT = swatch.selectedSize + GAP;

export interface PaletteStripProps {
  lp: LoadedPassage;
  remaining: Uint16Array;
  selected: number | null;
  onSelect(n: number): void;
}

/**
 * Colors that still have unfilled regions, in number order. The selected swatch is larger,
 * ringed, and kept scrolled into view. (M2 adds the progress ring and the finish animation.)
 */
export function PaletteStrip({ lp, remaining, selected, onSelect }: PaletteStripProps) {
  const { colors } = useTheme();
  const list = useMemo(() => unfinishedColors(lp.geometry.paletteNs, remaining), [lp, remaining]);
  const scroller = useRef<ScrollViewInstance>(null);
  const width = useRef(0);
  const index = selected === null ? -1 : list.indexOf(selected);

  useEffect(() => {
    if (index < 0 || width.current === 0) return;
    const x = Math.max(0, index * SLOT + SLOT / 2 - width.current / 2);
    scroller.current?.scrollTo({ x, animated: true });
  }, [index]);

  const onLayout = (e: LayoutChangeEvent) => {
    width.current = e.nativeEvent.layout.width;
  };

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
      {list.map((n) => {
        const hex = lp.colors.get(n) ?? '#000000';
        const on = n === selected;
        const size = on ? swatch.selectedSize : swatch.size;
        const left = remaining[n] ?? 0;
        return (
          <View key={n} style={styles.slot}>
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={`Color ${n}, ${left} ${left === 1 ? 'area' : 'areas'} left`}
              accessibilityState={{ selected: on }}
              onPress={() => onSelect(n)}
              style={[
                styles.swatch,
                {
                  width: size,
                  height: size,
                  backgroundColor: hex,
                  borderColor: on ? colors.primary : colors.line,
                  borderWidth: on ? swatch.ring : 1,
                },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.num, { color: inkOn(hex), fontSize: on ? 19 : 17 }]}
              >
                {n}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, alignItems: 'center', minHeight: swatch.selectedSize + 16 },
  slot: { width: SLOT, alignItems: 'center', justifyContent: 'center' },
  swatch: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.uiBold },
});
