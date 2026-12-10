import type { PassageV2 } from '../../content/schema';

/** Save renders the finished art at this multiple of the puzzle size (1200 x 1000 becomes 2400 x 2000). */
export const EXPORT_SCALE = 2;

/** Print embeds the art at the puzzle size, which keeps the one-page PDF small. */
export const PRINT_SCALE = 1;

export function exportSize(
  size: PassageV2['size'],
  scale: number = EXPORT_SCALE,
): { width: number; height: number } {
  return { width: Math.round(size[0] * scale), height: Math.round(size[1] * scale) };
}

export function artFileName(id: string): string {
  return `selah-${id}.png`;
}

export interface ActionResult {
  ok: boolean;
  /** Short status line shown in the modal and announced to screen readers. */
  message: string;
}

/** Copy for the status line. Kept together so tests and review see every string. */
export const SAVE_COPY = {
  saving: 'Saving the picture',
  savedNative: 'Saved to Photos',
  savedWeb: 'Saved. Check your downloads.',
  failed: 'Could not save. Check Photos access in Settings.',
  failedWeb: 'Could not save the picture.',
  printing: 'Opening print',
  printFailed: 'Could not open printing.',
  sharing: 'Opening share',
  shareFailed: 'Could not share the picture.',
  sharedWebSaved: 'Sharing is not available here. The picture was saved to your downloads.',
  sharedWebSavedText: 'Sharing is not available here. The picture was saved and the text copied.',
} as const;

export function pngDataUri(base64: string): string {
  return `data:image/png;base64,${base64}`;
}
