import { useCallback, type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import type { LoadedPassage } from '@/content/load';
import {
  effectiveTab,
  hasUnread,
  isTallTab,
  newestSetIndex,
  primaryAction,
  sheetHeightFor,
  shownSetIndex,
} from '@/game/sheet';
import { hasAnyReflection } from '@/game/shareText';
import { regionsUntilUnlock, unlockedSetCount } from '@/game/unlock';
import { usePlayLayout } from '@/render/layout';
import { useProgress } from '@/store/progress';
import { isGuarded, useSession, type SheetTab } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { focusRef } from '@/ui/focus';
import { Txt } from '@/ui/Txt';
import { FloatingButton } from './FloatingButton';
import { LatestTab } from './LatestTab';
import { PassageTab } from './PassageTab';
import { ReflectTab } from './ReflectTab';
import { SheetTabs } from './SheetTabs';
import { keepRange } from '@/ui/noBreak';

/**
 * The verse sheet plus the floating "Passage" / "New verses" button. Mounted once by the
 * drawing screen as an absolute overlay that fills the screen. It uses pointerEvents="box-none"
 * so the canvas and palette stay usable while the sheet is hidden.
 *
 * Reads and writes:
 * - useSession: sheetOpen, tab, page, autoOpenedAt (openSheet, hideSheet, setTab, setPage),
 *   setModal('share') from the footer's "Share my reflection" on the Reflect tab.
 * - useProgress: seenSetIndex (markSetsSeen), reflection (setReflection).
 * - usePlayLayout(): writes sheetHeight, reads chromeBottom to place the floating button.
 *
 * The drawing screen opens it automatically with openSheet('latest', setIndex, true) when a
 * set unlocks, and the completion modal opens it with openSheet('passage').
 */
export interface PassageSheetProps {
  lp: LoadedPassage;
  /** Regions filled so far. Unlocked sets derive from this. */
  filledCount: number;
  /** The drawing is complete: Reflect unlocks, "Keep coloring" never shows. */
  complete: boolean;
}

/** Header height above the art card: back row (44) plus margins. The safe area top is added. */
const HEADER_ALLOWANCE = 72;
const DURATION = 280;
const EASING = Easing.out(Easing.cubic);
/** Fling speed, in points per second, that counts as a swipe down. */
const FLING_VELOCITY = 800;
/** Drag distance that counts as a swipe down. */
const DRAG_THRESHOLD = 36;

export function PassageSheet({ lp, filledCount, complete }: PassageSheetProps) {
  const id = lp.passage.id;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight, fontScale } = useWindowDimensions();
  const { sheetHeight } = usePlayLayout();
  const reduced = useReducedMotion();

  const sheetOpen = useSession((s) => s.sheetOpen);
  const storedTab = useSession((s) => s.tab);
  const page = useSession((s) => s.page);
  const seenSetIndex = useProgress((s) => s.byPassage[id]?.seenSetIndex ?? -1);
  const canShare = useProgress((s) => {
    const r = s.byPassage[id]?.reflection;
    return !!r && hasAnyReflection(r);
  });
  const modal = useSession((s) => s.modal);
  const shareButton = useRef<ComponentRef<typeof View>>(null);
  const prevModal = useRef(modal);

  // The share preview closes back onto the button that opened it.
  useEffect(() => {
    if (prevModal.current === 'share' && modal === 'none') {
      const t = setTimeout(() => focusRef(shareButton), 150);
      prevModal.current = modal;
      return () => clearTimeout(t);
    }
    prevModal.current = modal;
  }, [modal]);

  const sets = lp.passage.sets;
  const unlockedCount = unlockedSetCount(sets, filledCount, lp.geometry.count);
  const tab = effectiveTab(storedTab, complete);
  const unread = hasUnread(seenSetIndex, unlockedCount);
  const untilNext = regionsUntilUnlock(sets, unlockedCount, filledCount, lp.geometry.count);

  // Snapshot what was seen when the sheet opened, so the "New" badge survives markSetsSeen.
  // Also remember whether the user has hidden the sheet once: the swipe hint stops after that.
  const [openSnap, setOpenSnap] = useState({ open: sheetOpen, seen: seenSetIndex, hidOnce: false });
  if (openSnap.open !== sheetOpen) {
    setOpenSnap({
      open: sheetOpen,
      seen: seenSetIndex,
      hidOnce: openSnap.hidOnce || !sheetOpen,
    });
  }
  const showSwipeHint = !openSnap.hidOnce && !complete && tab !== 'reflect';

  // Height of the visible sheet. Large text gets the tall sheet so content has room.
  const tall = isTallTab(tab, complete) || fontScale > 1.5;
  const target = sheetHeightFor(windowHeight, insets.top + HEADER_ALLOWANCE, tall);

  // h: laid out height. shown: 0 hidden to 1 open. drag: finger offset while swiping down.
  const h = useSharedValue(target);
  const shown = useSharedValue(sheetOpen ? 1 : 0);
  const drag = useSharedValue(0);

  // Content stays mounted until the close animation ends, then leaves the tab and focus order.
  const [mounted, setMounted] = useState(sheetOpen);
  if (sheetOpen && !mounted) setMounted(true);

  const showSheet = sheetOpen || (mounted && !reduced);

  // The push-up contract: write the visible height on every frame.
  useAnimatedReaction(
    () => Math.max(0, h.get() * shown.get() - drag.get()),
    (visible) => {
      sheetHeight.set(visible);
    },
  );
  useEffect(() => () => sheetHeight.set(0), [sheetHeight]);

  const wasOpenForHeight = useRef(false);
  useEffect(() => {
    const animate = sheetOpen && wasOpenForHeight.current && !reduced;
    wasOpenForHeight.current = sheetOpen;
    h.set(animate ? withTiming(target, { duration: DURATION, easing: EASING }) : target);
  }, [target, sheetOpen, reduced, h]);

  useEffect(() => {
    if (reduced) {
      shown.set(sheetOpen ? 1 : 0);
      drag.set(0);
      return;
    }
    const cfg = { duration: DURATION, easing: EASING };
    drag.set(withTiming(0, cfg));
    if (sheetOpen) {
      shown.set(withTiming(1, cfg));
    } else {
      shown.set(
        withTiming(0, cfg, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }
  }, [sheetOpen, reduced, shown, drag]);

  const sheetStyle = useAnimatedStyle(() => ({
    height: h.get(),
    transform: [{ translateY: (1 - shown.get()) * h.get() + drag.get() }],
  }));

  const hide = useCallback(() => useSession.getState().hideSheet(), []);

  // Android back closes the sheet before it leaves the drawing.
  useEffect(() => {
    if (!sheetOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      useSession.getState().hideSheet();
      return true;
    });
    return () => sub.remove();
  }, [sheetOpen]);

  // Web: Escape closes the sheet, unless a dialog above it is open (it handles its own Escape).
  useEffect(() => {
    if (!sheetOpen || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || useSession.getState().modal !== 'none') return;
      e.preventDefault();
      useSession.getState().hideSheet();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  // Sets count as seen once the sheet shows them.
  const shownIndex = shownSetIndex(tab, page, unlockedCount, sets.length);
  useEffect(() => {
    if (sheetOpen && shownIndex >= 0) useProgress.getState().markSetsSeen(id, shownIndex);
  }, [sheetOpen, shownIndex, id]);

  // Focus moves into the sheet on open and back to the floating button on close.
  const heading = useRef<ComponentRef<typeof View>>(null);
  const floating = useRef<ComponentRef<typeof View>>(null);
  const wasOpenForFocus = useRef(sheetOpen);
  useEffect(() => {
    if (sheetOpen === wasOpenForFocus.current) return;
    wasOpenForFocus.current = sheetOpen;
    const t = setTimeout(
      () => {
        if (sheetOpen) focusRef(heading);
        // A modal that opened as the sheet closed (completion) keeps focus.
        else if (useSession.getState().modal === 'none') focusRef(floating);
      },
      sheetOpen ? 350 : 120,
    );
    return () => clearTimeout(t);
  }, [sheetOpen]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .maxPointers(1)
        .activeOffsetY(10)
        .failOffsetX([-40, 40])
        .onUpdate((e) => {
          drag.set(Math.max(0, e.translationY));
        })
        .onEnd((e) => {
          if (e.translationY > DRAG_THRESHOLD || e.velocityY > FLING_VELOCITY) {
            scheduleOnRN(hide);
          } else {
            drag.set(withTiming(0, { duration: 150 }));
          }
        })
        .onFinalize((_e, success) => {
          if (!success) drag.set(withTiming(0, { duration: 150 }));
        }),
    [drag, hide],
  );

  const action = primaryAction(tab, complete);
  const onPrimary = () => {
    const session = useSession.getState();
    if (action.guarded && isGuarded(session.autoOpenedAt)) return;
    if (action.kind === 'tab') session.setTab(action.tab);
    else session.hideSheet();
  };
  const onTab = (next: SheetTab) => useSession.getState().setTab(next);
  const openFromButton = () =>
    useSession.getState().openSheet('latest', newestSetIndex(unlockedCount));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {showSheet && (
        <Animated.View
          pointerEvents={sheetOpen ? 'auto' : 'none'}
          accessibilityElementsHidden={!sheetOpen}
          importantForAccessibility={sheetOpen ? 'auto' : 'no-hide-descendants'}
          onAccessibilityEscape={hide}
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.line },
            sheetStyle,
          ]}
        >
          <GestureDetector gesture={pan}>
            <View style={styles.header}>
              <View style={styles.handleBox}>
                <View style={[styles.handle, { backgroundColor: colors.line }]} />
              </View>
              <View style={styles.titleRow}>
                <View
                  ref={heading}
                  accessible
                  accessibilityRole="header"
                  accessibilityLabel={`Passage, ${lp.passage.reference}`}
                  tabIndex={-1}
                  style={styles.title}
                >
                  <Txt variant="heading">{keepRange(lp.passage.reference)}</Txt>
                </View>
                <IconButton accessibilityLabel="Hide passage" onPress={hide}>
                  <Icon name="chevronDown" color={colors.text} />
                </IconButton>
              </View>
              <SheetTabs tab={tab} complete={complete} onSelect={onTab} />
            </View>
          </GestureDetector>

          <ScrollView
            key={tab}
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
            {tab === 'latest' && (
              <LatestTab
                lp={lp}
                filledCount={filledCount}
                unlockedCount={unlockedCount}
                seenSetIndex={openSnap.seen}
                page={page}
                onPage={(p) => useSession.getState().setPage(p)}
              />
            )}
            {tab === 'passage' && (
              <PassageTab lp={lp} filledCount={filledCount} unlockedCount={unlockedCount} />
            )}
            {tab === 'reflect' && <ReflectTab passageId={id} />}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
            {showSwipeHint && (
              <Txt variant="small" color="muted" style={styles.swipeHint}>
                Swipe down or tap the arrow to keep coloring
              </Txt>
            )}
            {tab === 'reflect' && canShare ? (
              <View style={styles.footerRow}>
                <View ref={shareButton} style={styles.footerShare}>
                  <Button
                    kind="secondary"
                    icon="share"
                    label="Share reflection"
                    accessibilityLabel="Share my reflection"
                    onPress={() => useSession.getState().setModal('share')}
                  />
                </View>
                <View style={styles.footerCell}>
                  <Button label={action.label} onPress={onPrimary} />
                </View>
              </View>
            ) : (
              <Button label={action.label} onPress={onPrimary} />
            )}
          </View>
        </Animated.View>
      )}
      {!sheetOpen && (
        <FloatingButton
          ref={floating}
          unread={unread}
          untilNext={untilNext}
          onPress={openFromButton}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  header: { paddingHorizontal: 20, paddingBottom: 4 },
  handleBox: { height: 24, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 40, height: 4, borderRadius: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  title: { flex: 1 },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  footer: { paddingHorizontal: 20, paddingTop: 8 },
  footerRow: { flexDirection: 'row', gap: 12 },
  footerShare: { flex: 3 },
  footerCell: { flex: 2 },
  swipeHint: { textAlign: 'center', marginBottom: 8 },
});
