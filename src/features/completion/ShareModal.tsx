import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LoadedPassage } from '@/content/load';
import { buildShareText, canShare, defaultShareInclude, type Reflection } from '@/game/shareText';
import { useProgress } from '@/store/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { useFocusOnOpen } from '@/ui/focus';
import { Icon } from '@/ui/Icon';
import { CloseButton, ModalShell } from '@/ui/ModalShell';
import { StatusLine } from '@/ui/StatusLine';
import { Txt } from '@/ui/Txt';
import { shareArt } from './exportArt';
import {
  SHARE_COPY,
  SHARE_SECTIONS,
  sectionChecked,
  sectionEnabled,
  toggleInclude,
} from './shareInclude';

/**
 * Visible when useSession().modal === 'share'.
 * The share preview for the reflection: Observe, Apply and Pray toggles (Pray off by default,
 * empty sections disabled), a preview of the text including the passage reference, and a
 * Share button using the native share sheet. Reads the reflection from useProgress.
 * On close: setModal('none'); focus returns to the "Share my reflection" link.
 */
export interface ShareModalProps {
  lp: LoadedPassage;
}

export function ShareModal({ lp }: ShareModalProps) {
  const visible = useSession((s) => s.modal === 'share');
  const close = useCallback(() => useSession.getState().setModal('none'), []);
  return (
    <ModalShell visible={visible} onClose={close} align="bottom">
      {visible && <ShareCard lp={lp} onClose={close} />}
    </ModalShell>
  );
}

/** Mounted only while open, so the toggles start from the defaults each time. */
function ShareCard({ lp, onClose }: { lp: LoadedPassage; onClose(): void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const headingRef = useFocusOnOpen(true);
  const stored = useProgress((s) => s.byPassage[lp.passage.id]?.reflection);
  const reflection = useMemo<Reflection>(
    () => ({
      observe: stored?.observe ?? '',
      apply: stored?.apply ?? '',
      pray: stored?.pray ?? '',
    }),
    [stored?.observe, stored?.apply, stored?.pray],
  );
  const [include, setInclude] = useState(() => defaultShareInclude(reflection));
  const [status, setStatus] = useState('');
  // The finished drawing goes with the reflection unless the user turns it off.
  const [withDrawing, setWithDrawing] = useState(true);

  const text = useMemo(
    () => buildShareText(lp.passage.reference, lp.passage.translation, reflection, include),
    [lp.passage.reference, lp.passage.translation, reflection, include],
  );
  const hasText = canShare(reflection, include);
  const shareable = hasText || withDrawing;

  const share = useCallback(async () => {
    setStatus('');
    if (withDrawing) {
      // Chosen sections go along as text. With none chosen, the drawing goes with its caption.
      const result = await shareArt(lp, hasText ? text : undefined);
      setStatus(result.message);
      return;
    }
    try {
      await Share.share({ message: text });
    } catch {
      // Web browsers without the share sheet: copy instead.
      try {
        if (Platform.OS === 'web') {
          await navigator.clipboard.writeText(text);
          setStatus(SHARE_COPY.copied);
          return;
        }
      } catch {
        // Fall through to the failure message.
      }
      setStatus(SHARE_COPY.failed);
    }
  }, [text, withDrawing, hasText, lp]);

  return (
    <View
      accessibilityViewIsModal
      style={[
        styles.sheet,
        { backgroundColor: colors.surface, borderColor: colors.line },
        { paddingBottom: insets.bottom + 16 },
      ]}
    >
      <View style={styles.headRow}>
        <View
          ref={headingRef}
          accessible
          accessibilityRole="header"
          tabIndex={-1}
          style={styles.flex}
        >
          <Txt variant="heading">{SHARE_COPY.title}</Txt>
        </View>
        <CloseButton onPress={onClose} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Txt variant="small" color="muted">
          {SHARE_COPY.intro}
        </Txt>

        <View style={styles.toggles}>
          {SHARE_SECTIONS.map(({ key, label }) => {
            const enabled = sectionEnabled(reflection, key);
            const checked = sectionChecked(include, reflection, key);
            return (
              <Pressable
                key={key}
                accessibilityRole="switch"
                accessibilityLabel={enabled ? label : `${label}, ${SHARE_COPY.emptySection}`}
                aria-checked={checked}
                aria-disabled={!enabled}
                disabled={!enabled}
                onPress={() => setInclude((cur) => toggleInclude(cur, reflection, key))}
                style={[
                  styles.chip,
                  {
                    backgroundColor: checked ? colors.primary : colors.bg,
                    borderColor: checked ? colors.primary : colors.line,
                    opacity: enabled ? 1 : 0.6,
                  },
                ]}
              >
                <View style={styles.chipTop}>
                  {checked && <Icon name="check" size={16} color={colors.onPrimary} />}
                  <Txt variant="label" color={checked ? 'onPrimary' : 'text'}>
                    {label}
                  </Txt>
                </View>
                <Txt variant="small" color={checked ? 'onPrimary' : 'muted'}>
                  {!enabled ? SHARE_COPY.emptySection : checked ? 'On' : 'Off'}
                </Txt>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Drawing"
            aria-checked={withDrawing}
            onPress={() => setWithDrawing((v) => !v)}
            style={[
              styles.chip,
              {
                backgroundColor: withDrawing ? colors.primary : colors.bg,
                borderColor: withDrawing ? colors.primary : colors.line,
              },
            ]}
          >
            <View style={styles.chipTop}>
              {withDrawing && <Icon name="check" size={16} color={colors.onPrimary} />}
              <Txt variant="label" color={withDrawing ? 'onPrimary' : 'text'}>
                Drawing
              </Txt>
            </View>
            <Txt variant="small" color={withDrawing ? 'onPrimary' : 'muted'}>
              {withDrawing ? 'On' : 'Off'}
            </Txt>
          </Pressable>
        </View>

        <View style={[styles.preview, { borderColor: colors.line, backgroundColor: colors.bg }]}>
          <Txt variant="small" color="muted">
            Preview
          </Txt>
          <Txt variant="verse" selectable>
            {text}
          </Txt>
          {withDrawing && (
            <Txt variant="small" color="muted">
              Your finished drawing is included as a picture.
            </Txt>
          )}
          {!shareable && (
            <Txt variant="small" color="muted">
              {SHARE_COPY.empty}
            </Txt>
          )}
        </View>

        <Button
          label="Share"
          accessibilityLabel="Share reflection"
          icon="share"
          style={styles.action}
          disabled={!shareable}
          onPress={share}
        />
        <StatusLine message={status} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    maxHeight: '88%',
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderWidth: 1,
    paddingTop: 12,
  },
  flex: { flex: 1 },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 20,
    paddingRight: 8,
  },
  content: { padding: 20, paddingTop: 8, gap: 14 },
  toggles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexGrow: 1,
    flexBasis: 96,
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  chipTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  preview: { borderWidth: 1, borderRadius: radii.md, padding: 14, gap: 6 },
  action: { minHeight: 48 },
});
