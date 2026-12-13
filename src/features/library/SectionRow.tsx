import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { Txt } from '@/ui/Txt';
import { cardAria, cardState, type LibraryEntry } from './sections';
import { Thumbnail } from './Thumbnail';
import { keepRange } from '@/ui/noBreak';

const CARD_WIDTH = 156;

/** Small card in a section row: thumbnail, title and a text state. */
function PassageCard({ entry, onOpen }: { entry: LibraryEntry; onOpen(id: string): void }) {
  const { colors } = useTheme();
  const { item } = entry;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={cardAria(item)}
      onPress={() => onOpen(item.id)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.line, width: CARD_WIDTH },
        pressed && styles.pressed,
      ]}
    >
      <Thumbnail lp={entry.lp} filled={entry.filled} width={CARD_WIDTH - 16} />
      <Txt variant="label" numberOfLines={2}>
        {keepRange(item.title)}
      </Txt>
      <View style={styles.stateRow}>
        {item.completed && <Icon name="check" size={16} color={colors.muted} />}
        <Txt variant="small" color="muted" style={styles.stateText}>
          {cardState(item)}
        </Txt>
      </View>
    </Pressable>
  );
}

/** A titled horizontal row of small cards. Callers skip empty rows. */
export function SectionRow({
  title,
  entries,
  onOpen,
}: {
  title: string;
  entries: readonly LibraryEntry[];
  onOpen(id: string): void;
}) {
  return (
    <View style={styles.section}>
      <Txt variant="heading" accessibilityRole="header" style={styles.heading}>
        {title}
      </Txt>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {entries.map((e) => (
          <PassageCard key={e.item.id} entry={e} onOpen={onOpen} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  heading: { paddingHorizontal: 20 },
  row: { paddingHorizontal: 20, gap: 12, alignItems: 'flex-start' },
  card: { borderRadius: radii.md, borderWidth: 1, padding: 8, gap: 6 },
  pressed: { opacity: 0.85 },
  stateRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stateText: { flexShrink: 1 },
});
