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
  onPress(): void;
}

/**
 * "Passage" or "New verses" with a static dot, bottom right just above the palette strip.
 * No animation. The words carry the state; the dot is extra.
 */
export const FloatingButton = forwardRef<ComponentRef<typeof View>, FloatingButtonProps>(
  function FloatingButton({ unread, onPress }, ref) {
    const { colors } = useTheme();
    const { chromeBottom } = usePlayLayout();
    const label = floatingLabel(unread);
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
          <Txt variant="label" color="onPrimary">
            {label.text}
          </Txt>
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
});
