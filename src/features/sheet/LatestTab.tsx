import { StyleSheet, View } from 'react-native';
import type { LoadedPassage } from '@/content/load';
import { clampPage, stepText } from '@/game/sheet';
import { lockedSetText, regionsUntilUnlock } from '@/game/unlock';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radii } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';
import { VerseText } from './VerseText';

export interface LatestTabProps {
  lp: LoadedPassage;
  filledCount: number;
  unlockedCount: number;
  seenSetIndex: number;
  page: number;
  onPage(page: number): void;
}

/** One set at a time with previous and next steppers. Locked sets show skeleton lines. */
export function LatestTab({
  lp,
  filledCount,
  unlockedCount,
  seenSetIndex,
  page,
  onPage,
}: LatestTabProps) {
  const { colors } = useTheme();
  const sets = lp.passage.sets;
  const index = clampPage(page, sets.length);
  const set = sets[index];
  const unlocked = index < unlockedCount;
  const isNew = unlocked && index > seenSetIndex;
  const atStart = index <= 0;
  const atEnd = index >= sets.length - 1;

  return (
    <View>
      <View style={styles.stepper}>
        <IconButton
          accessibilityLabel="Previous set"
          accessibilityState={{ disabled: atStart }}
          disabled={atStart}
          onPress={() => onPage(index - 1)}
          style={atStart ? styles.dim : undefined}
        >
          <Icon name="back" size={20} color={colors.text} />
        </IconButton>
        <View style={styles.stepLabel}>
          <Txt variant="small" color="muted" style={styles.stepText}>
            {stepText(index, sets.length)}
          </Txt>
          {isNew && (
            <View style={[styles.badge, { backgroundColor: colors.soft }]}>
              <Txt variant="small" color="softText" style={styles.stepText}>
                New
              </Txt>
            </View>
          )}
        </View>
        <IconButton
          accessibilityLabel="Next set"
          accessibilityState={{ disabled: atEnd }}
          disabled={atEnd}
          onPress={() => onPage(index + 1)}
          style={atEnd ? { ...styles.dim, ...styles.flip } : styles.flip}
        >
          <Icon name="back" size={20} color={colors.text} />
        </IconButton>
      </View>

      {unlocked && set ? (
        <VerseText verses={set.verses} />
      ) : (
        <View>
          <View accessible={false} importantForAccessibility="no-hide-descendants">
            {[1, 0.9, 0.55].map((w) => (
              <View
                key={w}
                style={[styles.bar, { width: `${w * 100}%`, backgroundColor: colors.line }]}
              />
            ))}
          </View>
          <Txt variant="body" color="muted" style={styles.lockedText}>
            {lockedSetText(regionsUntilUnlock(sets, index, filledCount, lp.geometry.count))}
          </Txt>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  stepLabel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stepText: { fontFamily: fonts.uiSemibold },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radii.pill },
  dim: { opacity: 0.35 },
  flip: { transform: [{ scaleX: -1 }] },
  bar: { height: 12, borderRadius: 6, marginTop: 12 },
  lockedText: { marginTop: 16 },
});
