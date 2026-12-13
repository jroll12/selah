import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LoadedPassage } from '@/content/load';
import { Thumbnail } from '@/features/library/Thumbnail';
import { deriveProgress } from '@/game/progress';
import { useProgress } from '@/store/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { useFocusOnOpen } from '@/ui/focus';
import { CloseButton, ModalShell } from '@/ui/ModalShell';
import { StatusLine } from '@/ui/StatusLine';
import { Txt } from '@/ui/Txt';
import { printArt, saveArt, shareArt } from './exportArt';
import { SAVE_COPY } from './exportSpec';
import { keepRange } from '@/ui/noBreak';

/** Long enough for the modal's fade out (about 300ms on web) to finish. */
const MODAL_CLOSE_MS = 350;

/**
 * Visible when useSession().modal === 'complete'.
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

export function CompletionModal({ lp, order, onWatchReplay }: CompletionModalProps) {
  const visible = useSession((s) => s.modal === 'complete');
  const id = lp.passage.id;

  const close = useCallback(() => {
    useSession.getState().setModal('none');
    useProgress.getState().markCompletionSeen(id);
  }, [id]);

  const readPassage = useCallback(() => {
    const session = useSession.getState();
    session.setModal('none');
    useProgress.getState().markCompletionSeen(id);
    // Open the sheet after the modal has closed: closing hands focus back to the trigger,
    // and the sheet's heading must take focus after that, not before.
    setTimeout(() => useSession.getState().openSheet('passage'), MODAL_CLOSE_MS);
  }, [id]);

  return (
    <ModalShell visible={visible} onClose={close} align="center">
      {visible && (
        <CompleteCard
          lp={lp}
          order={order}
          onClose={close}
          onRead={readPassage}
          onWatchReplay={onWatchReplay}
        />
      )}
    </ModalShell>
  );
}

function CompleteCard({
  lp,
  order,
  onClose,
  onRead,
  onWatchReplay,
}: {
  lp: LoadedPassage;
  order: number[];
  onClose(): void;
  onRead(): void;
  onWatchReplay(): void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headingRef = useFocusOnOpen(true);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState<'save' | 'print' | 'share' | null>(null);

  // The modal only shows a finished drawing, so every region is filled.
  const filled = useMemo(() => deriveProgress(lp.geometry, order).filled, [lp.geometry, order]);
  const artWidth = Math.min(width - 40 - 40, 420);

  const run = useCallback(
    async (kind: 'save' | 'print' | 'share') => {
      if (busy) return;
      setBusy(kind);
      setStatus(
        kind === 'save'
          ? SAVE_COPY.saving
          : kind === 'share'
            ? SAVE_COPY.sharing
            : SAVE_COPY.printing,
      );
      // Let the status paint before the synchronous render work starts.
      await new Promise((r) => setTimeout(r, 30));
      // Sharing from here sends the drawing alone. The reflection has its own preview and toggles.
      const result =
        kind === 'save'
          ? await saveArt(lp)
          : kind === 'share'
            ? await shareArt(lp)
            : await printArt(lp);
      setStatus(result.message);
      setBusy(null);
    },
    [busy, lp],
  );

  return (
    <View
      accessibilityViewIsModal
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.line,
          maxHeight: height - insets.top - insets.bottom - 24,
        },
      ]}
    >
      <View style={styles.closeRow}>
        <CloseButton onPress={onClose} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.art}>
          <Thumbnail lp={lp} filled={filled} width={artWidth} />
        </View>
        <View style={styles.titleBox}>
          <View ref={headingRef} accessible accessibilityRole="header" tabIndex={-1}>
            <Txt variant="title" style={styles.center}>
              {`${keepRange(lp.passage.title)} complete`}
            </Txt>
          </View>
          <Txt variant="small" color="muted" style={styles.center}>
            {lp.passage.translationName}
          </Txt>
        </View>
        <Button label="Watch replay" kind="text" onPress={onWatchReplay} />
        <Button label="Read the passage" onPress={onRead} />
        <View style={styles.actions}>
          <Button
            label={busy === 'save' ? 'Saving' : 'Save'}
            accessibilityLabel="Save picture"
            kind="secondary"
            icon="download"
            style={styles.action}
            disabled={busy !== null}
            onPress={() => run('save')}
          />
          <Button
            label="Share picture"
            accessibilityLabel="Share picture"
            kind="secondary"
            icon="share"
            style={styles.action}
            disabled={busy !== null}
            onPress={() => run('share')}
          />
          <Button
            label="Print"
            accessibilityLabel="Print picture and passage"
            kind="secondary"
            icon="print"
            style={styles.action}
            disabled={busy !== null}
            onPress={() => run('print')}
          />
        </View>
        <StatusLine message={status} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 520,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  closeRow: { position: 'absolute', top: 6, right: 6, zIndex: 2 },
  content: { padding: 20, paddingTop: 52, gap: 12 },
  art: { alignItems: 'center' },
  titleBox: { gap: 2, alignItems: 'center' },
  center: { textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexGrow: 1, minHeight: 48 },
});
