import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';

/** Small stroke icons drawn with Skia (24-unit grid). No icon font dependency. */
const ICONS = {
  back: 'M15 5 L8 12 L15 19',
  magnifier: 'M10.5 4 A6.5 6.5 0 1 1 10.5 17 A6.5 6.5 0 1 1 10.5 4 Z M15.5 15.5 L20 20',
  gear: 'M12 8.5 A3.5 3.5 0 1 1 12 15.5 A3.5 3.5 0 1 1 12 8.5 Z M12 2.5 L12 5 M12 19 L12 21.5 M2.5 12 L5 12 M19 12 L21.5 12 M5.3 5.3 L7.1 7.1 M16.9 16.9 L18.7 18.7 M5.3 18.7 L7.1 16.9 M16.9 7.1 L18.7 5.3',
  download: 'M12 4 L12 15 M7 10.5 L12 15.5 L17 10.5 M5 19.5 L19 19.5',
  fit: 'M4 9 L4 4 L9 4 M15 4 L20 4 L20 9 M20 15 L20 20 L15 20 M9 20 L4 20 L4 15',
  chevronDown: 'M6 9 L12 15 L18 9',
  close: 'M6 6 L18 18 M18 6 L6 18',
  check: 'M5 12.5 L10 17.5 L19 7',
  print: 'M7 9 L7 4 L17 4 L17 9 M7 17 L5 17 L5 10 L19 10 L19 17 L17 17 M7 14 L17 14 L17 20 L7 20 Z',
  share: 'M12 15 L12 4 M8 8 L12 4 L16 8 M5 13 L5 19 L19 19 L19 13',
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: string }) {
  const path = useMemo(() => Skia.Path.MakeFromSVGString(ICONS[name])!, [name]);
  const k = size / 24;
  return (
    // Static icons release their WebGL context after drawing; browsers allow only about 16.
    <Canvas
      style={{ width: size, height: size }}
      pointerEvents="none"
      __destroyWebGLContextAfterRender
    >
      <Path
        path={path}
        color={color}
        style="stroke"
        strokeWidth={2}
        strokeCap="round"
        strokeJoin="round"
        transform={[{ scale: k }]}
      />
    </Canvas>
  );
}
