import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Txt } from './Txt';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  kind?: 'primary' | 'secondary' | 'text';
  style?: ViewStyle;
}

/** Pill button with a role, a label and a 44pt minimum target. */
export function Button({
  label,
  kind = 'primary',
  style,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const bg =
    kind === 'primary' ? colors.primary : kind === 'secondary' ? colors.surface : 'transparent';
  const fg = kind === 'primary' ? 'onPrimary' : 'text';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, borderColor: kind === 'secondary' ? colors.line : 'transparent' },
        pressed && styles.pressed,
        style,
      ]}
      {...rest}
    >
      <Txt variant="label" color={fg}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
});
