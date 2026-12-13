import { router } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroCard } from '@/features/library/HeroCard';
import { SectionRow } from '@/features/library/SectionRow';
import { useLibrary } from '@/features/library/useLibrary';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';

function openPassage(id: string) {
  router.push({ pathname: '/passage/[id]', params: { id } });
}

/** Library (home): Today's drawing, then Popular, New and Completed rows. Empty rows are hidden. */
export default function Library() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { hero, seasonal, popular, newest, completed } = useLibrary();
  const heroWidth = Math.min(width - 40, 480);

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
        <IconButton
          accessibilityLabel="Settings"
          caption="Settings"
          onPress={() => router.push('/settings')}
        >
          <Icon name="settings" size={20} color={colors.text} />
        </IconButton>
      </View>

      {hero && <HeroCard entry={hero} width={heroWidth} onOpen={openPassage} />}
      {seasonal.map((row) => (
        <SectionRow key={row.title} title={row.title} entries={row.entries} onOpen={openPassage} />
      ))}
      {popular.length > 0 && <SectionRow title="Popular" entries={popular} onOpen={openPassage} />}
      {newest.length > 0 && <SectionRow title="New" entries={newest} onOpen={openPassage} />}
      {completed.length > 0 && (
        <SectionRow title="Completed" entries={completed} onOpen={openPassage} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { gap: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
});
