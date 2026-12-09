import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadPassage, type LoadedPassage } from '@/content/load';
import { getPassageData } from '@/content/registry';
import { CompletionModal } from '@/features/completion/CompletionModal';
import { ShareModal } from '@/features/completion/ShareModal';
import { DevMenu } from '@/features/dev/DevMenu';
import { DEV_MENU_ENABLED } from '@/features/dev/flags';
import { FrameMeter } from '@/features/dev/FrameMeter';
import { PaletteStrip } from '@/features/coloring/PaletteStrip';
import { PuzzleCanvas, type PuzzleCanvasHandle } from '@/features/coloring/PuzzleCanvas';
import { PassageSheet } from '@/features/sheet/PassageSheet';
import {
  filledAnnouncement,
  FIRST_RUN_STATUS,
  puzzleSummary,
  wrongColorMessage,
} from '@/game/copy';
import { pickHintRegion } from '@/game/hint';
import { percentFilled } from '@/game/progress';
import { resolveTap } from '@/geometry/hitTest';
import type { Viewport } from '@/geometry/viewport';
import { artInset, PlayLayoutContext, type PlayLayout } from '@/render/layout';
import { useProgress } from '@/store/progress';
import { useSession } from '@/store/session';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { art, radii } from '@/theme/tokens';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';

export default function PassageRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = getPassageData(id);
  const lp = useMemo(() => (data ? loadPassage(data) : null), [data]);
  if (!lp) {
    return (
      <View style={styles.center}>
        <Txt>That drawing could not be found.</Txt>
      </View>
    );
  }
  return <Drawing lp={lp} />;
}

function haptic() {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

function Drawing({ lp }: { lp: LoadedPassage }) {
  const id = lp.passage.id;
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  // Creates or restores progress; the store subscription below re-renders when it is ready.
  useLayoutEffect(() => {
    useProgress.getState().ensure(lp);
    useSession.getState().reset();
  }, [lp]);

  const progress = useProgress((s) => s.byPassage[id]);
  const derived = useProgress((s) => s.derived[id]);
  const showMatching = useSettings((s) => s.showMatching);
  const hasFilledOnce = useSettings((s) => s.hasFilledOnce);
  const coach = useSession((s) => s.coach);

  const canvas = useRef<PuzzleCanvasHandle>(null);
  const lastSwitch = useRef<{ prev: number; t: number } | null>(null);
  const [devOpen, setDevOpen] = useState(false);
  const [meterOn, setMeterOn] = useState(false);

  // Push-up layout: the sheet writes sheetHeight, this screen writes chromeBottom.
  const sheetHeight = useSharedValue(0);
  const chromeBottom = useSharedValue(0);
  const playLayout = useMemo<PlayLayout>(
    () => ({ sheetHeight, chromeBottom }),
    [sheetHeight, chromeBottom],
  );
  const artStyle = useAnimatedStyle(() => ({
    marginBottom: artInset(sheetHeight.get(), chromeBottom.get()),
  }));
  const onChromeLayout = useCallback(
    (e: LayoutChangeEvent) => {
      chromeBottom.set(e.nativeEvent.layout.height);
    },
    [chromeBottom],
  );

  const selected = progress?.selected ?? null;
  const complete = derived ? derived.filledCount === lp.geometry.count : false;
  const pct = derived ? percentFilled(derived.filledCount, lp.geometry.count) : 0;

  const fillRegion = useCallback(
    (region: number) => {
      const result = useProgress.getState().fill(lp, region);
      if (!result.changed) return result;
      haptic();
      useSettings.getState().markFilledOnce();
      const session = useSession.getState();
      session.setCoach(null);
      if (result.completed) {
        // M2a adds the zoom to fit and the replay before the modal.
        session.hideSheet();
        session.setModal('complete');
      } else if (result.unlockedSet !== null) {
        haptic();
        session.openSheet('latest', result.unlockedSet, true);
      }
      return result;
    },
    [lp],
  );

  const onTapPuzzle = useCallback(
    (x: number, y: number, scale: number) => {
      const state = useProgress.getState();
      const p = state.byPassage[id];
      const d = state.derived[id];
      if (!p || !d) return;
      const res = resolveTap(lp.geometry, d.filled, p.selected, x, y, scale);
      if (res.kind === 'fill') {
        lastSwitch.current = null;
        fillRegion(res.region);
      } else if (res.kind === 'select') {
        lastSwitch.current = { prev: p.selected, t: Date.now() };
        state.select(id, res.n);
        useSession.getState().setCoach(wrongColorMessage(res.n));
      }
    },
    [fillRegion, id, lp],
  );

  // The second tap of a double tap zooms; undo a color switch the first tap made.
  const onDoubleTap = useCallback(() => {
    const s = lastSwitch.current;
    if (s && Date.now() - s.t < 400) {
      useProgress.getState().select(id, s.prev);
      useSession.getState().setCoach(null);
    }
    lastSwitch.current = null;
  }, [id]);

  const onViewportSettled = useCallback(
    (v: Viewport) => useProgress.getState().setViewport(id, v),
    [id],
  );

  const onSelect = useCallback(
    (n: number) => {
      useProgress.getState().select(id, n);
      useSession.getState().setCoach(null);
    },
    [id],
  );

  // Screen reader: "Fill next area" fills one unfilled region of the selected color.
  const onAccessibilityAction = useCallback(
    (e: AccessibilityActionEvent) => {
      if (e.nativeEvent.actionName !== 'fillNext') return;
      const state = useProgress.getState();
      const p = state.byPassage[id];
      const d = state.derived[id];
      if (!p || !d) return;
      const v = p.viewport;
      const target = pickHintRegion(lp.geometry, d.filled, d.remaining, p.selected, v.cx, v.cy);
      if (!target) return;
      if (target.n !== p.selected) state.select(id, target.n);
      fillRegion(target.region);
      const after = useProgress.getState().derived[id]!;
      AccessibilityInfo.announceForAccessibility(
        filledAnnouncement(target.n, after.remaining[target.n] ?? 0),
      );
    },
    [fillRegion, id, lp],
  );

  if (!progress || !derived) return null;

  const status = !hasFilledOnce ? FIRST_RUN_STATUS : coach;
  const remainingSelected = selected !== null ? (derived.remaining[selected] ?? 0) : 0;
  const summary = puzzleSummary(
    lp.passage.title,
    pct,
    complete ? null : selected,
    remainingSelected,
  );

  return (
    <PlayLayoutContext.Provider value={playLayout}>
      <View style={[styles.page, { backgroundColor: colors.bg, paddingTop: insets.top + 4 }]}>
        <View style={styles.header}>
          <IconButton accessibilityLabel="Back to Library" onPress={() => router.back()}>
            <Icon name="back" color={colors.text} />
          </IconButton>
          <View style={styles.titleBox}>
            <Txt variant="heading" numberOfLines={1} accessibilityRole="header">
              {lp.passage.title}
            </Txt>
            <Txt variant="small" color="muted" accessibilityLabel={`${pct} percent colored`}>
              {pct}%
            </Txt>
          </View>
          {complete && (
            <IconButton
              accessibilityLabel="Open completed drawing"
              onPress={() => useSession.getState().setModal('complete')}
            >
              <Icon name="download" color={colors.text} />
            </IconButton>
          )}
          {DEV_MENU_ENABLED ? (
            <IconButton accessibilityLabel="Open dev menu" onPress={() => setDevOpen(true)}>
              <Txt variant="small" color="muted">
                Dev
              </Txt>
            </IconButton>
          ) : (
            <View style={styles.spacer} />
          )}
        </View>

        <Animated.View
          style={[styles.artCard, artStyle]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={summary}
          accessibilityActions={complete ? [] : [{ name: 'fillNext', label: 'Fill next area' }]}
          onAccessibilityAction={onAccessibilityAction}
        >
          <PuzzleCanvas
            ref={canvas}
            lp={lp}
            filled={derived.filled}
            selected={complete ? null : selected}
            showMatching={showMatching}
            initialViewport={progress.viewport}
            onTapPuzzle={onTapPuzzle}
            onDoubleTap={onDoubleTap}
            onViewportSettled={onViewportSettled}
          />
          {meterOn && <FrameMeter />}
        </Animated.View>

        <View onLayout={onChromeLayout} style={{ paddingBottom: insets.bottom + 8 }}>
          {/* Space is always reserved so the art never shifts when the status line comes or goes. */}
          <View style={styles.statusBox}>
            <Txt
              variant="small"
              color="muted"
              style={styles.status}
              accessibilityLiveRegion="polite"
            >
              {status ?? ''}
            </Txt>
          </View>
          <PaletteStrip
            lp={lp}
            remaining={derived.remaining}
            selected={complete ? null : selected}
            onSelect={onSelect}
          />
        </View>

        <PassageSheet lp={lp} filledCount={derived.filledCount} complete={complete} />
        <CompletionModal
          lp={lp}
          order={progress.order}
          onWatchReplay={() => {
            // M2a replaces this with the canvas replay, then reopens the modal.
            useSession.getState().setModal('none');
          }}
        />
        <ShareModal lp={lp} />

        {DEV_MENU_ENABLED && (
          <DevMenu
            visible={devOpen}
            meterOn={meterOn}
            onClose={() => setDevOpen(false)}
            onToggleMeter={() => setMeterOn((m) => !m)}
            onFillAllButFive={() => {
              useProgress.getState().devFillAllBut(lp, 5);
              setDevOpen(false);
            }}
            onReset={() => {
              useProgress.getState().devReset(lp);
              canvas.current?.animateTo({
                zoom: 1,
                cx: lp.geometry.width / 2,
                cy: lp.geometry.height / 2,
              });
              setDevOpen(false);
            }}
          />
        )}
      </View>
    </PlayLayoutContext.Provider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 4 },
  titleBox: { flex: 1, alignItems: 'center' },
  spacer: { width: 44 },
  artCard: {
    flex: 1,
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: art.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: art.cardBorder,
  },
  statusBox: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 20 },
  status: { textAlign: 'center' },
});
