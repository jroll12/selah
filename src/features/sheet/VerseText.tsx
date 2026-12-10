import { StyleSheet, View } from 'react-native';
import type { Verse } from '@/content/schema';
import { fonts } from '@/theme/tokens';
import { Txt } from '@/ui/Txt';

/** Verses as plain text: a small verse number, then the verse in the serif face. */
export function VerseText({ verses }: { verses: readonly Verse[] }) {
  return (
    <View style={styles.list}>
      {verses.map((v) => (
        <Txt key={v.n} variant="verse">
          <Txt variant="small" color="muted" style={styles.num}>
            {v.n}{' '}
          </Txt>
          {v.text}
        </Txt>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  num: { fontFamily: fonts.uiSemibold },
});
