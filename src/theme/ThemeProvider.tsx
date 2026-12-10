import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from '../store/settings';
import { themes, type ThemeColors, type ThemeName } from './tokens';

interface ThemeValue {
  name: ThemeName;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeValue>({ name: 'light', colors: themes.light });

/** Follows the system setting unless the user picked a theme in Settings. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const preference = useSettings((s) => s.theme);
  const name: ThemeName =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  const value = useMemo(() => ({ name, colors: themes[name] }), [name]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}
