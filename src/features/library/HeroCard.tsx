import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Txt } from '@/ui/Txt';
import { heroAria, heroCta, heroMeta, type LibraryEntry } from './sections';
import { Thumbnail } from './Thumbnail';
import { keepRange } from '@/ui/noBreak';

/** Progress bar with a text value beside it, so state is never color alone. */
function ProgressBar({
  percent,
  started,
  label,
}: {
  percent: number;
  started: boolean;
  label: string;
}) {
  const shown = started && percent === 0 ? 1 : percent;
  const { colors } = useTheme();
  return (
    <View style={styles.progressRow}>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        style={[styles.track, { backgroundColor: colors.line }]}
      >
        <View
          style={[styles.fill, { backgroundColor: colors.primary, width: `${shown}%` }]}
          importantForAccessibility="no-hide-descendants"
        />
      </View>
      <Txt variant="small" color="muted" importantForAccessibility="no-hide-descendants">
        {started && percent === 0 ? '<1%' : `${percent}%`}
      </Txt>
    </View>
  );
}

/** "Today's drawing": the first passage not yet completed (or the first, once all are done). */
export function HeroCard({
  entry,
  width,
  onOpen,
}: {
  entry: LibraryEntry;
  width: number;
  onOpen(id: string): void;
}) {
  const { colors } = useTheme();
  const { item } = entry;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={heroAria(item)}
      onPress={() => onOpen(item.id)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.line, width },
        pressed && styles.pressed,
      ]}
    >
      <Thumbnail lp={entry.lp} filled={entry.filled} width={width - 24} />
      <View style={[styles.badge, { backgroundColor: colors.soft }]}>
        <Txt variant="small" style={{ color: colors.softText }}>
          Today&apos;s drawing
        </Txt>
      </View>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Txt variant="title" accessibilityRole="header">
            {keepRange(item.title)}
          </Txt>
          {item.reference !== item.title && (
            <Txt variant="small" color="muted">
              {keepRange(item.reference)}
            </Txt>
          )}
          <Txt variant="small" color="muted">
            {heroMeta(item)}
          </Txt>
        </View>
        <View style={[styles.cta, { backgroundColor: colors.primary }]}>
          <Txt variant="label" color="onPrimary">
            {heroCta(item)}
          </Txt>
        </View>
      </View>
      <ProgressBar
        percent={item.percent}
        started={item.started}
        label={
          item.started && item.percent === 0
            ? 'less than 1 percent colored'
            : `${item.percent} percent colored`
        }
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  pressed: { opacity: 0.85 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  titleText: { flexGrow: 1, flexShrink: 1, flexBasis: 160, gap: 2 },
  cta: {
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { flex: 1, height: 8, borderRadius: radii.pill, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radii.pill },
});
