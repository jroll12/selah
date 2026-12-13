import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings, type ThemePreference } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { goBack } from '@/ui/goBack';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Match system' },
  { value: 'light', label: 'Evensong (light)' },
  { value: 'dark', label: 'Evensong (dark)' },
];

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);
  const showMatching = useSettings((s) => s.showMatching);
  const setShowMatching = useSettings((s) => s.setShowMatching);

  return (
    <View style={[styles.page, { backgroundColor: colors.bg, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <IconButton accessibilityLabel="Back" onPress={goBack}>
          <Icon name="back" color={colors.text} />
        </IconButton>
        <Txt variant="heading" accessibilityRole="header">
          Settings
        </Txt>
      </View>

      <Txt variant="label" color="muted" style={styles.section}>
        Theme
      </Txt>
      <View
        accessibilityRole="radiogroup"
        style={[styles.group, { borderColor: colors.line, backgroundColor: colors.surface }]}
      >
        {THEMES.map((t) => {
          const on = theme === t.value;
          return (
            <Pressable
              key={t.value}
              accessibilityRole="radio"
              aria-checked={on}
              accessibilityLabel={t.label}
              onPress={() => setTheme(t.value)}
              style={styles.row}
            >
              <Txt>{t.label}</Txt>
              <View style={[styles.radio, { borderColor: on ? colors.primary : colors.muted }]}>
                {on && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Txt variant="label" color="muted" style={styles.section}>
        Coloring
      </Txt>
      <View style={[styles.group, { borderColor: colors.line, backgroundColor: colors.surface }]}>
        <Pressable
          accessibilityRole="switch"
          aria-checked={showMatching}
          accessibilityState={{ checked: showMatching }}
          accessibilityLabel="Show matching areas"
          onPress={() => setShowMatching(!showMatching)}
          style={styles.row}
        >
          <View style={styles.rowText}>
            <Txt>Show matching areas</Txt>
            <Txt variant="small" color="muted">
              Shades the uncolored areas of the color you picked.
            </Txt>
          </View>
          {/* The whole row is the switch, so the target is the row, not a 40 x 20 control. */}
          <View
            style={[styles.track, { backgroundColor: showMatching ? colors.primary : colors.line }]}
          >
            <View
              style={[
                styles.thumb,
                {
                  backgroundColor: colors.surface,
                  alignSelf: showMatching ? 'flex-end' : 'flex-start',
                },
              ]}
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  section: { marginTop: 20, marginBottom: 8 },
  group: { borderRadius: radii.md, borderWidth: 1, overflow: 'hidden' },
  row: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowText: { flex: 1, gap: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  track: { width: 52, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center' },
  thumb: { width: 26, height: 26, borderRadius: 13 },
});
