import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Txt } from './Txt';

export interface IconButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Required: icon-only buttons need a screen reader label. */
  accessibilityLabel: string;
  children: ReactNode;
  /** Optional short word shown under the icon, for icons whose meaning is not obvious. */
  caption?: string;
  style?: ViewStyle;
}

export function IconButton({ children, caption, style, ...rest }: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        { borderColor: colors.line },
        pressed && { backgroundColor: colors.surface },
        style,
      ]}
      {...rest}
    >
      {children}
      {caption && (
        <Txt variant="small" style={styles.caption} maxFontSizeMultiplier={1.3}>
          {caption}
        </Txt>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { fontSize: 11, lineHeight: 13, marginTop: 1 },
});
