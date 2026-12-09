import type { LoadedPassage } from '@/content/load';

/**
 * M2 contract (workstream c owns this file). Visible when useSession().modal === 'share'.
 * The share preview for the reflection: Observe, Apply and Pray toggles (Pray off by default,
 * empty sections disabled), a preview of the text including the passage reference, and a
 * Share button using the native share sheet. Reads the reflection from useProgress.
 * On close: setModal('none'); focus returns to the "Share my reflection" link.
 */
export interface ShareModalProps {
  lp: LoadedPassage;
}

export function ShareModal(_props: ShareModalProps) {
  return null;
}
