import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Skia needs CanvasKit (WASM) loaded before any Skia call on web. On native it is ready at once.
 * Never call Skia APIs at module load time: on web they would run before this resolves.
 */
export function useSkiaReady(): boolean {
  const [ready, setReady] = useState(Platform.OS !== 'web');
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let alive = true;
    const base = (Constants.expoConfig?.experiments?.baseUrl ?? '').replace(/\/$/, '');
    import('@shopify/react-native-skia/lib/module/web')
      .then(({ LoadSkiaWeb }) => LoadSkiaWeb({ locateFile: (file: string) => `${base}/${file}` }))
      .then(() => alive && setReady(true))
      .catch((e: unknown) => console.error('Could not load Skia for web', e));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}
