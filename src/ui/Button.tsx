import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  kind?: 'primary' | 'secondary' | 'text';
  /** Optional leading icon, for actions such as Save, Print and Share. */
  icon?: IconName;
  style?: ViewStyle;
}

/** Pill button with a role, a label and a 44pt minimum target. Dims when disabled. */
export function Button({
  label,
  kind = 'primary',
  icon,
  style,
  disabled,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const bg =
    kind === 'primary' ? colors.primary : kind === 'secondary' ? colors.surface : 'transparent';
  const border =
    kind === 'primary' ? colors.primary : kind === 'secondary' ? colors.line : 'transparent';
  const fg = kind === 'primary' ? 'onPrimary' : 'text';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      aria-disabled={!!disabled}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, borderColor: border },
        disabled ? styles.disabled : pressed && styles.pressed,
        style,
      ]}
      {...rest}
    >
      {icon && <Icon name={icon} size={18} color={colors[fg]} />}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
});
