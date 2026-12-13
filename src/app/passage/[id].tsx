import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadPassage, type LoadedPassage } from '@/content/load';
import { getPassageData } from '@/content/registry';
import { PaletteStrip } from '@/features/coloring/PaletteStrip';
import { PuzzleCanvas, type PuzzleCanvasHandle } from '@/features/coloring/PuzzleCanvas';
import { useReplay } from '@/features/coloring/useReplay';
import { CompletionModal } from '@/features/completion/CompletionModal';
import { ShareModal } from '@/features/completion/ShareModal';
import { DevMenu } from '@/features/dev/DevMenu';
import { DEV_MENU_ENABLED } from '@/features/dev/flags';
import { FrameMeter } from '@/features/dev/FrameMeter';
import { PassageSheet } from '@/features/sheet/PassageSheet';
import {
  colorDoneMessage,
  filledAnnouncement,
  firstFillMessage,
  FIRST_RUN_STATUS,
  hintAnnouncement,
  puzzleSummary,
  REPLAY_STATUS,
  wrongColorMessage,
} from '@/game/copy';
import { HINT_MS, hintZoom, pickHintRegion } from '@/game/hint';
import { percentText, percentWords } from '@/game/progress';
import { resolveTap, topmostRegionAt } from '@/geometry/hitTest';
import { firstViewZoom, fitViewport, type Viewport } from '@/geometry/viewport';
import { filledFromOrder } from '@/render/basePicture';
import { artInset, PlayLayoutContext, type PlayLayout } from '@/render/layout';
import { useProgress } from '@/store/progress';
import { useSession } from '@/store/session';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { art, radii } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { goBack } from '@/ui/goBack';
import { StatusLine } from '@/ui/StatusLine';
import { Txt } from '@/ui/Txt';
import { keepRange } from '@/ui/noBreak';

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
  const g = lp.geometry;
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();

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
  const hintRegion = useSession((s) => s.hintRegion);

  const canvas = useRef<PuzzleCanvasHandle>(null);
  const lastSwitch = useRef<{ prev: number } | null>(null);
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
  const complete = derived ? derived.filledCount === g.count : false;
  const filledSoFar = derived?.filledCount ?? 0;
  const pctText = percentText(filledSoFar, g.count);
  const pctWords = percentWords(filledSoFar, g.count);
  const fit = useMemo(() => fitViewport({ width: g.width, height: g.height }), [g]);

  // Completion: zoom back to fit, replay the user's fills, then open the modal.
  const onReplayDone = useCallback(() => {
    useSession.getState().setReplaying(false);
    useSession.getState().setModal('complete');
  }, []);
  const replay = useReplay(g.count, onReplayDone);
  const startReplay = replay.start;
  const playCompletion = useCallback(() => {
    const session = useSession.getState();
    session.hideSheet();
    session.setHint(null);
    session.setModal('none');
    if (reduceMotion) {
      session.setModal('complete');
      return;
    }
    session.setReplaying(true);
    if (canvas.current) canvas.current.animateTo(fit, startReplay);
    else startReplay();
  }, [fit, reduceMotion, startReplay]);
  const replaying = replay.shown !== null;
  // Set before the zoom to fit, so controls lock for the whole completion sequence.
  const replayPending = useSession((s) => s.replaying);
  const order = progress?.order;
  const replayFilled = useMemo(
    () => (replay.shown === null || !order ? null : filledFromOrder(g.count, order, replay.shown)),
    [g.count, order, replay.shown],
  );

  const fillRegion = useCallback(
    (region: number) => {
      const result = useProgress.getState().fill(lp, region);
      if (!result.changed) return result;
      haptic();
      const firstEver = !useSettings.getState().hasFilledOnce;
      useSettings.getState().markFilledOnce();
      const session = useSession.getState();
      const n = g.n[region]!;
      const left = useProgress.getState().derived[id]?.remaining[n] ?? 0;
      session.setCoach(
        firstEver ? firstFillMessage(n, left) : result.colorDone ? colorDoneMessage(n) : null,
      );
      if (result.completed) {
        playCompletion();
      } else if (result.unlockedSet !== null) {
        haptic();
        session.openSheet('latest', result.unlockedSet, true);
      }
      return result;
    },
    [g, id, lp, playCompletion],
  );

  // Regions the last tap touched: the one it acted on and the one under the finger.
  const lastTapRegions = useRef<readonly number[]>([]);
  const onTapPuzzle = useCallback(
    (x: number, y: number, scale: number, maybeDouble: boolean): 'double' | void => {
      const state = useProgress.getState();
      const p = state.byPassage[id];
      const d = state.derived[id];
      if (!p || !d) return;
      // A quick second tap is a double tap only on the same area. On a neighbor it is a fill,
      // so fast coloring of adjacent areas never zooms by accident.
      const top = topmostRegionAt(lp.geometry, x, y);
      if (maybeDouble && lastTapRegions.current.includes(top)) {
        lastTapRegions.current = [];
        return 'double';
      }
      const res = resolveTap(lp.geometry, d.filled, p.selected, x, y, scale);
      lastTapRegions.current = res.kind === 'none' ? [top] : [top, res.region];
      lastSwitch.current = null;
      if (res.kind === 'fill') {
        fillRegion(res.region);
      } else if (res.kind === 'select') {
        lastSwitch.current = { prev: p.selected };
        state.select(id, res.n);
        useSession.getState().setCoach(wrongColorMessage(res.n));
      }
    },
    [fillRegion, id, lp],
  );

  // The second tap of a double tap zooms; undo a color switch the first tap made. Only a
  // double tap can reach here, and every other tap clears lastSwitch, so no clock check.
  const onDoubleTap = useCallback(() => {
    const s = lastSwitch.current;
    if (s) {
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

  // "Show me one number": frame one unfilled region of the selected color and ring it in gold.
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
    },
    [],
  );
  const onHint = useCallback(() => {
    const state = useProgress.getState();
    const p = state.byPassage[id];
    const d = state.derived[id];
    const c = canvas.current;
    if (!p || !d || !c) return;
    const v = c.getViewport();
    const target = pickHintRegion(g, d.filled, d.remaining, p.selected, v.cx, v.cy);
    if (!target) return;
    const session = useSession.getState();
    if (target.n !== p.selected) state.select(id, target.n);
    session.setCoach(null);
    const zoom = Math.max(v.zoom, hintZoom(g.r[target.region]!, c.getFitScale()));
    c.animateTo({ zoom, cx: g.labelX[target.region]!, cy: g.labelY[target.region]! });
    session.setHint(target.region);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => {
      if (useSession.getState().hintRegion === target.region) useSession.getState().setHint(null);
    }, HINT_MS);
    AccessibilityInfo.announceForAccessibility(hintAnnouncement(target.n));
  }, [g, id]);

  const onFit = useCallback(() => canvas.current?.animateTo(fit), [fit]);

  // First view of a fresh drawing: zoom in on the selected color's nearest area so numbers are
  // readable before the first tap. Only when nothing is filled and the view is still at fit.
  const onFirstLayout = useCallback(() => {
    const state = useProgress.getState();
    const p = state.byPassage[id];
    const d = state.derived[id];
    const c = canvas.current;
    if (!p || !d || !c || d.filledCount > 0 || p.viewport.zoom !== 1) return;
    const target = pickHintRegion(g, d.filled, d.remaining, p.selected, g.width / 2, g.height / 2);
    if (!target) return;
    const zoom = firstViewZoom(c.getCanvasSize(), { width: g.width, height: g.height });
    c.animateTo({ zoom, cx: g.labelX[target.region]!, cy: g.labelY[target.region]! });
  }, [g, id]);

  // Screen reader: "Fill next area" fills one unfilled region of the selected color.
  const fillNext = useCallback(() => {
    const state = useProgress.getState();
    const p = state.byPassage[id];
    const d = state.derived[id];
    if (!p || !d) return;
    const v = p.viewport;
    const target = pickHintRegion(g, d.filled, d.remaining, p.selected, v.cx, v.cy);
    if (!target) return;
    if (target.n !== p.selected) state.select(id, target.n);
    fillRegion(target.region);
    const after = useProgress.getState().derived[id]!;
    const line = filledAnnouncement(target.n, after.remaining[target.n] ?? 0);
    // Web has no announce API; the status line is a polite live region, so say it there.
    if (Platform.OS === 'web') useSession.getState().setCoach(line);
    else AccessibilityInfo.announceForAccessibility(line);
  }, [fillRegion, g, id]);
  const onAccessibilityAction = useCallback(
    (e: AccessibilityActionEvent) => {
      if (e.nativeEvent.actionName === 'fillNext') fillNext();
    },
    [fillNext],
  );
  // Keyboard (web): the picture is a Tab stop; Enter or Space fills the next area.
  const artKeyProps =
    Platform.OS === 'web' && !complete
      ? {
          tabIndex: 0 as const,
          'aria-keyshortcuts': 'Enter Space',
          onKeyDown: (e: { key?: string; preventDefault?(): void }) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault?.();
            if (!useSession.getState().replaying) fillNext();
          },
        }
      : null;

  if (!progress || !derived) return null;

  const zoomedIn = progress.viewport.zoom > 1.01;
  // A wrong-color message explains a color switch, so it wins over the first-run line.
  const status = replaying ? REPLAY_STATUS : (coach ?? (!hasFilledOnce ? FIRST_RUN_STATUS : null));
  const remainingSelected = selected !== null ? (derived.remaining[selected] ?? 0) : 0;
  const summary = puzzleSummary(
    lp.passage.title,
    pctWords,
    complete ? null : selected,
    remainingSelected,
  );

  return (
    <PlayLayoutContext.Provider value={playLayout}>
      <View style={[styles.page, { backgroundColor: colors.bg, paddingTop: insets.top + 4 }]}>
        <View style={styles.header}>
          <View style={styles.side}>
            <IconButton accessibilityLabel="Back to Library" onPress={goBack}>
              <Icon name="back" color={colors.text} />
            </IconButton>
          </View>
          <View style={styles.titleBox}>
            <Txt variant="heading" numberOfLines={1} accessibilityRole="header">
              {keepRange(lp.passage.title)}
            </Txt>
            <Txt variant="small" color="muted" accessibilityLabel={`${pctWords} colored`}>
              {pctText}
            </Txt>
          </View>
          <View style={[styles.side, styles.sideEnd]}>
            {complete ? (
              <IconButton
                accessibilityLabel="Save, share or print your drawing"
                caption="Save"
                disabled={replayPending}
                onPress={() => useSession.getState().setModal('complete')}
              >
                <Icon name="download" size={20} color={colors.text} />
              </IconButton>
            ) : (
              <IconButton
                accessibilityLabel="Hint: show me one number"
                caption="Hint"
                onPress={onHint}
              >
                <Icon name="magnifier" size={20} color={colors.text} />
              </IconButton>
            )}
            {DEV_MENU_ENABLED && (
              <IconButton accessibilityLabel="Open dev menu" onPress={() => setDevOpen(true)}>
                <Txt variant="small" color="muted">
                  Dev
                </Txt>
              </IconButton>
            )}
          </View>
        </View>

        <Animated.View
          style={[styles.artCard, artStyle]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={summary}
          accessibilityActions={complete ? [] : [{ name: 'fillNext', label: 'Fill next area' }]}
          onAccessibilityAction={onAccessibilityAction}
          {...artKeyProps}
        >
          <PuzzleCanvas
            ref={canvas}
            lp={lp}
            filled={replayFilled ?? derived.filled}
            selected={complete || replaying ? null : selected}
            showMatching={showMatching}
            initialViewport={progress.viewport}
            onTapPuzzle={onTapPuzzle}
            onDoubleTap={onDoubleTap}
            onViewportSettled={onViewportSettled}
            onFirstLayout={onFirstLayout}
            hintRegion={replaying ? null : hintRegion}
            outlines={!replaying}
            hideNumbers={replaying}
          />
          {zoomedIn && !replaying && (
            <View style={styles.fitButton}>
              <IconButton
                accessibilityLabel="Fit to screen"
                onPress={onFit}
                style={{
                  ...styles.fitInner,
                  backgroundColor: colors.surface,
                  borderColor: colors.line,
                }}
              >
                <Icon name="fit" size={20} color={colors.text} />
              </IconButton>
            </View>
          )}
          {replaying && (
            <>
              {/* Tapping the picture also skips; the visible button says so. */}
              <Pressable
                style={StyleSheet.absoluteFill}
                accessible={false}
                importantForAccessibility="no"
                onPress={replay.skip}
              />
              <View style={styles.skipBox} pointerEvents="box-none">
                <Button label="Skip replay" kind="secondary" onPress={replay.skip} />
              </View>
            </>
          )}
          {meterOn && <FrameMeter />}
        </Animated.View>

        <View onLayout={onChromeLayout} style={{ paddingBottom: insets.bottom + 8 }}>
          {/* Space is always reserved so the art never shifts when the status line comes or goes. */}
          <View style={styles.statusBox}>
            <StatusLine message={status ?? ''} />
          </View>
          <PaletteStrip
            lp={lp}
            remaining={derived.remaining}
            selected={complete ? null : selected}
            onSelect={onSelect}
          />
        </View>

        <PassageSheet lp={lp} filledCount={derived.filledCount} complete={complete} />
        <CompletionModal lp={lp} order={progress.order} onWatchReplay={playCompletion} />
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
              canvas.current?.animateTo(fit);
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
  side: { width: 96, flexDirection: 'row', alignItems: 'center' },
  sideEnd: { justifyContent: 'flex-end' },
  skipBox: { position: 'absolute', left: 0, right: 0, top: 12, alignItems: 'center' },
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
  fitButton: { position: 'absolute', top: 8, right: 8 },
  fitInner: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth },
  statusBox: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 20 },
});
