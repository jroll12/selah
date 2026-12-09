/**
 * Native version (web is skiaReady.web.ts). Skia is ready at once on iOS and Android.
 * Keeping the web loader in its own file stops Metro bundling CanvasKit's Node code natively.
 */
export function useSkiaReady(): boolean {
  return true;
}
