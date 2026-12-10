import { StyleSheet, View } from 'react-native';

export interface ProgressRingProps {
  /** Outer diameter in points. */
  size: number;
  stroke: number;
  /** 0 to 1. */
  progress: number;
  color: string;
  track: string;
}

/**
 * A thin circular progress ring built from views (two clipped half rings), so a strip of
 * 70 swatches needs no canvas. The arc starts at 12 o'clock and runs clockwise.
 */
export function ProgressRing({ size, stroke, progress, color, track }: ProgressRingProps) {
  const deg = Math.min(1, Math.max(0, progress)) * 360;
  const half = size / 2;
  const ring = { width: size, height: size, borderRadius: half, borderWidth: stroke };
  // Left and bottom borders form the half ring over 180..360 degrees after a 45 degree turn;
  // top and right borders form 0..180. Each is turned further and clipped to its half.
  const rightTurn = 45 + Math.min(deg, 180);
  const leftTurn = 45 + Math.max(0, deg - 180);
  return (
    <View
      style={{ width: size, height: size }}
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.abs, ring, { borderColor: track }]} />
      {deg > 0 && (
        <View style={[styles.clip, { left: half, width: half, height: size }]}>
          <View
            style={[
              styles.abs,
              ring,
              {
                left: -half,
                borderColor: 'transparent',
                borderLeftColor: color,
                borderBottomColor: color,
                transform: [{ rotate: `${rightTurn}deg` }],
              },
            ]}
          />
        </View>
      )}
      {deg > 180 && (
        <View style={[styles.clip, { left: 0, width: half, height: size }]}>
          <View
            style={[
              styles.abs,
              ring,
              {
                left: 0,
                borderColor: 'transparent',
                borderTopColor: color,
                borderRightColor: color,
                transform: [{ rotate: `${leftTurn}deg` }],
              },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', top: 0 },
  clip: { position: 'absolute', top: 0, overflow: 'hidden' },
});
