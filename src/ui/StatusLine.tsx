import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { Txt } from './Txt';

/** Polite status text. Space stays reserved so buttons do not jump when it appears. */
export function StatusLine({ message }: { message: string }) {
  const lastRef = useRef('');
  useEffect(() => {
    // iOS ignores live regions, so announce there. Android and web use the live region below.
    if (message && message !== lastRef.current && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
    lastRef.current = message;
  }, [message]);
  return (
    <View style={styles.status}>
      <Txt
        variant="small"
        color="muted"
        accessibilityRole="status"
        accessibilityLiveRegion="polite"
        style={styles.statusText}
      >
        {message}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  status: { minHeight: 20, justifyContent: 'center' },
  statusText: { textAlign: 'center' },
});
