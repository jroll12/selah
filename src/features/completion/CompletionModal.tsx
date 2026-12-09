import type { LoadedPassage } from '@/content/load';

/**
 * M2 contract (workstream c owns this file). Visible when useSession().modal === 'complete'.
 * Shows the finished art, "<title> complete", the translation name, a "Watch replay" text
 * button, "Read the passage" (primary), Save, Print and a close X.
 *
 * On close: setModal('none') and useProgress.markCompletionSeen(id); focus returns to the
 * trigger. "Read the passage": setModal('none') then openSheet('passage').
 */
export interface CompletionModalProps {
  lp: LoadedPassage;
  /** Region indexes in fill order (the art is complete, so this is every region). */
  order: number[];
  /** Closes the modal and plays the replay on the canvas; the drawing screen reopens the modal after. */
  onWatchReplay(): void;
}

export function CompletionModal(_props: CompletionModalProps) {
  return null;
}
