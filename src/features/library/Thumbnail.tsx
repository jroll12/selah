import { Canvas, Group, Picture } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LoadedPassage } from '@/content/load';
import { buildBasePicture } from '@/render/basePicture';
import { getRegionPaths } from '@/render/paths';
import { art, radii } from '@/theme/tokens';

/** The drawing as the user has colored it so far, scaled to a given width. */
export function Thumbnail({
  lp,
  filled,
  width,
}: {
  lp: LoadedPassage;
  filled: Uint8Array;
  width: number;
}) {
  const scale = width / lp.geometry.width;
  const height = lp.geometry.height * scale;
  const picture = useMemo(
    () =>
      buildBasePicture(lp, getRegionPaths(lp), {
        filled,
        selected: null,
        showMatching: false,
        outlineWidth: 0.6 / scale,
      }),
    [lp, filled, scale],
  );
  return (
    <View
      style={[styles.card, { width, height }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {/* Static: drawn once, then the WebGL context is released. Browsers allow only about 16. */}
      <Canvas style={{ width, height }} __destroyWebGLContextAfterRender>
        <Group transform={[{ scale }]}>
          <Picture picture={picture} />
        </Group>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: art.cardBorder,
    backgroundColor: art.paper,
  },
});
