import { useEffect, useState } from 'react';
import Constants from 'expo-constants';

/**
 * Web version (native is skiaReady.ts). Skia needs CanvasKit (WASM) loaded before any Skia call.
 * Never call Skia APIs at module load time: they would run before this resolves.
 */
export function useSkiaReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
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
