import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';

export interface IconButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Required: icon-only buttons need a screen reader label. */
  accessibilityLabel: string;
  children: ReactNode;
  style?: ViewStyle;
}

export function IconButton({ children, style, ...rest }: IconButtonProps) {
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
});
