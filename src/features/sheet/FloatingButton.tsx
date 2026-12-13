import { forwardRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { floatingLabel } from '@/game/sheet';
import { usePlayLayout } from '@/render/layout';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Txt } from '@/ui/Txt';

const GAP_ABOVE_CHROME = 12;

export interface FloatingButtonProps {
  unread: boolean;
  /** Areas left before the next verse unlocks; 0 when none is locked. */
  untilNext: number;
  onPress(): void;
}

/**
 * "Passage" or "New verses" with a static dot, bottom right just above the palette strip.
 * While a verse is still locked it adds "Next verse in N areas" so progress toward the next
 * verse is visible without opening the sheet. No animation. The words carry the state.
 */
export const FloatingButton = forwardRef<ComponentRef<typeof View>, FloatingButtonProps>(
  function FloatingButton({ unread, untilNext, onPress }, ref) {
    const { colors } = useTheme();
    const { chromeBottom } = usePlayLayout();
    const label = floatingLabel(unread, untilNext);
    const style = useAnimatedStyle(() => ({ bottom: chromeBottom.get() + GAP_ABOVE_CHROME }));
    return (
      <Animated.View style={[styles.wrap, style]} pointerEvents="box-none">
        <Pressable
          ref={ref}
          accessibilityRole="button"
          accessibilityLabel={label.a11y}
          onPress={onPress}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View>
            <Txt variant="label" color="onPrimary">
              {label.text}
            </Txt>
            {label.meter && (
              <Txt variant="small" color="onPrimary" style={styles.meter}>
                {label.meter}
              </Txt>
            )}
          </View>
          {unread && <View style={[styles.dot, { backgroundColor: colors.onPrimary }]} />}
        </Pressable>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: 16 },
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  meter: { fontSize: 12, lineHeight: 15, opacity: 0.9 },
});
