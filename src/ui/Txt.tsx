import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, type } from '@/theme/tokens';
import type { ThemeColors } from '@/theme/tokens';

type Variant = 'wordmark' | 'title' | 'heading' | 'verse' | 'body' | 'label' | 'small';

const variants: Record<Variant, TextStyle> = {
  wordmark: {
    fontFamily: fonts.serifSemibold,
    fontSize: type.wordmark,
    lineHeight: type.wordmark * 1.15,
  },
  title: { fontFamily: fonts.serifSemibold, fontSize: type.title, lineHeight: type.title * 1.2 },
  heading: {
    fontFamily: fonts.serifSemibold,
    fontSize: type.heading,
    lineHeight: type.heading * 1.25,
  },
  verse: { fontFamily: fonts.serif, fontSize: type.verse, lineHeight: type.verse * 1.5 },
  body: { fontFamily: fonts.ui, fontSize: type.body, lineHeight: type.body * 1.4 },
  label: { fontFamily: fonts.uiSemibold, fontSize: type.label, lineHeight: type.label * 1.3 },
  small: { fontFamily: fonts.ui, fontSize: type.small, lineHeight: type.small * 1.35 },
};

export interface TxtProps extends TextProps {
  variant?: Variant;
  color?: keyof ThemeColors;
}

/** Themed text. Scales with Dynamic Type; components cap scaling only where layout requires it. */
export function Txt({ variant = 'body', color = 'text', style, ...rest }: TxtProps) {
  const { colors } = useTheme();
  return <Text {...rest} style={[variants[variant], { color: colors[color] }, style]} />;
}
