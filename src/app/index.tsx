import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadPassage } from '@/content/load';
import { passages } from '@/content/registry';
import { deriveProgress, percentFilled } from '@/game/progress';
import { Thumbnail } from '@/features/library/Thumbnail';
import { useProgress } from '@/store/progress';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';

/** Library (home). M1 shell: one card per passage. The full hero and sections come in M2. */
export default function Library() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const byPassage = useProgress((s) => s.byPassage);

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.page,
        { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.header}>
        <Txt variant="wordmark" accessibilityRole="header">
          Selah
        </Txt>
        <IconButton accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
          <Icon name="gear" color={colors.text} />
        </IconButton>
      </View>

      {passages.map((p) => {
        const lp = loadPassage(p);
        const saved = byPassage[p.id];
        const order = saved && saved.contentKey === lp.key ? saved.order : [];
        const derived = deriveProgress(lp.geometry, order);
        const pct = percentFilled(derived.filledCount, lp.geometry.count);
        const cta = pct >= 100 ? 'View' : order.length > 0 ? 'Continue' : 'Start';
        return (
          <View
            key={p.id}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}
          >
            <Thumbnail lp={lp} filled={derived.filled} width={300} />
            <Txt variant="title">{p.title}</Txt>
            <Txt variant="small" color="muted">
              {order.length > 0
                ? `${pct}% colored`
                : `${lp.geometry.count} areas, about ${p.estimatedMinutes} minutes`}
            </Txt>
            <Button
              label={cta}
              accessibilityLabel={`${cta} ${p.title}`}
              onPress={() => router.push({ pathname: '/passage/[id]', params: { id: p.id } })}
            />
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, gap: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { borderRadius: radii.lg, borderWidth: 1, padding: 16, gap: 10, alignItems: 'flex-start' },
});
