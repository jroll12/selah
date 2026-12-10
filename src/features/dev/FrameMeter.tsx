import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

interface Stats {
  fps: number;
  worstMs: number;
  dropped: number;
}

/**
 * UI-thread frame meter for the dev menu. Reports average fps, the slowest frame and the
 * number of frames over 20ms in the last second. This is the number to report for the
 * 60fps check (on the device you test with).
 */
export function FrameMeter() {
  const [stats, setStats] = useState<Stats>({ fps: 0, worstMs: 0, dropped: 0 });
  const acc = useSharedValue({ frames: 0, start: 0, worst: 0, dropped: 0 });

  useFrameCallback((info) => {
    const a = acc.value;
    const dt = info.timeSincePreviousFrame ?? 0;
    if (a.start === 0) {
      acc.value = { frames: 0, start: info.timestamp, worst: 0, dropped: 0 };
      return;
    }
    const frames = a.frames + 1;
    const worst = Math.max(a.worst, dt);
    const dropped = a.dropped + (dt > 20 ? 1 : 0);
    const elapsed = info.timestamp - a.start;
    if (elapsed >= 1000) {
      scheduleOnRN(setStats, { fps: (frames * 1000) / elapsed, worstMs: worst, dropped });
      acc.value = { frames: 0, start: info.timestamp, worst: 0, dropped: 0 };
    } else {
      acc.value = { frames, start: a.start, worst, dropped };
    }
  });

  return (
    <View
      style={styles.box}
      pointerEvents="none"
      accessible
      accessibilityLabel={`Frame rate ${Math.round(stats.fps)}`}
    >
      <Text style={styles.text}>
        {stats.fps.toFixed(1)} fps · worst {Math.round(stats.worstMs)}ms · slow {stats.dropped}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
    backgroundColor: 'rgba(18,24,38,0.85)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  text: { color: '#F3EEE3', fontSize: 12, fontVariant: ['tabular-nums'] },
});
