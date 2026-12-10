import { StyleSheet, View } from 'react-native';
import { lockedSetText } from '@/game/unlock';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from '@/ui/Txt';

/** A set that is not unlocked yet: skeleton lines plus "Color N more areas to unlock". */
export function LockedSet({ remaining }: { remaining: number }) {
  const { colors } = useTheme();
  return (
    <View>
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        {[1, 0.9, 0.55].map((w) => (
          <View
            key={w}
            style={[styles.bar, { width: `${w * 100}%`, backgroundColor: colors.line }]}
          />
        ))}
      </View>
      <Txt variant="body" color="muted" style={styles.text}>
        {lockedSetText(remaining)}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 12, borderRadius: 6, marginTop: 12 },
  text: { marginTop: 16 },
});
