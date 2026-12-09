import { ImageFormat, Skia, type SkImage } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { LoadedPassage } from '@/content/load';
import { buildBasePicture } from '@/render/basePicture';
import { getRegionPaths } from '@/render/paths';
import {
  artFileName,
  EXPORT_SCALE,
  exportSize,
  pngDataUri,
  PRINT_SCALE,
  SAVE_COPY,
  type ActionResult,
} from './exportSpec';
import { allVerses, buildPrintHtml } from './printHtml';

/**
 * Renders the finished art (every region filled, no selection, no tint) on an offscreen Skia
 * surface at `scale` times the puzzle size. A GPU surface is tried first; a CPU surface is the
 * fallback, which is also what web without WebGL gets.
 */
export function renderArtImage(lp: LoadedPassage, scale: number): SkImage {
  const { width, height } = exportSize(lp.passage.size, scale);
  const surface = Skia.Surface.MakeOffscreen(width, height) ?? Skia.Surface.Make(width, height);
  if (!surface) throw new Error('Could not create an offscreen surface');
  const filled = new Uint8Array(lp.geometry.count).fill(1);
  const picture = buildBasePicture(lp, getRegionPaths(lp), {
    filled,
    selected: null,
    showMatching: false,
    outlineWidth: 0.5,
    outlines: false,
  });
  const canvas = surface.getCanvas();
  canvas.scale(scale, scale);
  canvas.drawPicture(picture);
  surface.flush();
  return surface.makeImageSnapshot();
}

/** PNG bytes of the finished art at 2x the puzzle size. */
export function renderArtPng(lp: LoadedPassage, scale: number = EXPORT_SCALE): Uint8Array {
  return renderArtImage(lp, scale).encodeToBytes(ImageFormat.PNG);
}

function lightHaptic() {
  if (Platform.OS !== 'web')
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

function downloadOnWeb(bytes: Uint8Array, name: string) {
  const blob = new Blob([bytes as BlobPart], { type: 'image/png' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Native: cache file, then the photo library. Web: a PNG download. */
export async function saveArt(lp: LoadedPassage): Promise<ActionResult> {
  const name = artFileName(lp.passage.id);
  try {
    const bytes = renderArtPng(lp);
    if (Platform.OS === 'web') {
      downloadOnWeb(bytes, name);
      return { ok: true, message: SAVE_COPY.savedWeb };
    }
    const MediaLibrary = await import('expo-media-library/legacy');
    const permission = await MediaLibrary.requestPermissionsAsync(true);
    if (!permission.granted) return { ok: false, message: SAVE_COPY.failed };
    const { File, Paths } = await import('expo-file-system');
    const file = new File(Paths.cache, name);
    file.create({ overwrite: true });
    await file.write(bytes);
    try {
      await MediaLibrary.saveToLibraryAsync(file.uri);
    } finally {
      try {
        file.delete();
      } catch {
        // The cache is cleared by the system anyway.
      }
    }
    lightHaptic();
    return { ok: true, message: SAVE_COPY.savedNative };
  } catch {
    return { ok: false, message: Platform.OS === 'web' ? SAVE_COPY.failedWeb : SAVE_COPY.failed };
  }
}

/** Opens the system print dialog with a one-page layout of the art and the passage. */
export async function printArt(lp: LoadedPassage): Promise<ActionResult> {
  try {
    const image = renderArtImage(lp, PRINT_SCALE);
    const html = buildPrintHtml({
      title: lp.passage.title,
      reference: lp.passage.reference,
      translationName: lp.passage.translationName,
      verses: allVerses(lp.passage),
      imageSrc: pngDataUri(image.encodeToBase64(ImageFormat.PNG)),
    });
    if (Platform.OS === 'web') {
      await printHtmlOnWeb(html);
    } else {
      const Print = await import('expo-print');
      await Print.printAsync({ html });
    }
    return { ok: true, message: '' };
  } catch {
    return { ok: false, message: SAVE_COPY.printFailed };
  }
}

/** expo-print on web prints the app page and ignores `html`, so print the document in a hidden frame. */
function printHtmlOnWeb(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    frame.onload = () => {
      const win = frame.contentWindow;
      if (!win) {
        frame.remove();
        reject(new Error('No print frame'));
        return;
      }
      win.focus();
      win.print();
      setTimeout(() => frame.remove(), 60_000);
      resolve();
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
}
