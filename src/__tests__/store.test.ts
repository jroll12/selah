import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadPassage } from '../content/load';
import { useProgress } from '../store/progress';
import { useSettings } from '../store/settings';
import { isGuarded, SHEET_GUARD_MS } from '../store/session';
import { readPsalm23 } from '../test-utils/helpers';

const lp = loadPassage(readPsalm23());
const id = lp.passage.id;

function regionsOfColorFirst(): number[] {
  // A realistic order: every region, grouped by color.
  return Array.from({ length: lp.geometry.count }, (_, i) => i).sort(
    (a, b) => lp.geometry.n[a]! - lp.geometry.n[b]! || a - b,
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  useProgress.setState({ byPassage: {}, derived: {} });
});

describe('progress store', () => {
  it('starts with color 1 selected, fit viewport and nothing filled', () => {
    useProgress.getState().ensure(lp);
    const p = useProgress.getState().byPassage[id]!;
    expect(p.selected).toBe(1);
    expect(p.order).toEqual([]);
    expect(p.viewport.zoom).toBe(1);
  });

  it('reports set unlocks at 19, 90, 160, 231, 301 and 371 fills and completion on the last fill', () => {
    const unlocks: [number, number][] = [];
    let completedAt = -1;
    regionsOfColorFirst().forEach((region, k) => {
      const r = useProgress.getState().fill(lp, region);
      expect(r.changed).toBe(true);
      if (r.unlockedSet !== null) unlocks.push([k + 1, r.unlockedSet]);
      if (r.completed) completedAt = k + 1;
    });
    expect(unlocks).toEqual([
      [19, 0],
      [90, 1],
      [160, 2],
      [231, 3],
      [301, 4],
      [371, 5],
    ]);
    expect(completedAt).toBe(371);
    const p = useProgress.getState().byPassage[id]!;
    expect(p.order).toHaveLength(371);
    expect(p.completedAt).not.toBeNull();
    expect(typeof p.lastFillAt).toBe('number');
  });

  it('resets fills but keeps the reflection when the passage art changes', () => {
    useProgress.getState().fill(lp, 7);
    useProgress.getState().setReflection(id, { observe: 'He leads me' });
    useProgress.getState().ensure({ ...lp, key: `${lp.key}-new-art` });
    const p = useProgress.getState().byPassage[id]!;
    expect(p.order).toEqual([]);
    expect(p.reflection.observe).toBe('He leads me');
  });

  it('ignores a second fill of the same region', () => {
    useProgress.getState().fill(lp, 7);
    const r = useProgress.getState().fill(lp, 7);
    expect(r.changed).toBe(false);
    expect(useProgress.getState().byPassage[id]!.order).toEqual([7]);
  });

  it('auto-advances to the next unfinished color when a color is finished', () => {
    useProgress.getState().ensure(lp);
    const ones = Array.from(lp.geometry.byColor.get(1)!);
    let last = null;
    for (const i of ones) last = useProgress.getState().fill(lp, i);
    expect(last?.colorDone).toBe(true);
    expect(last?.selected).toBe(2);
    expect(useProgress.getState().byPassage[id]!.selected).toBe(2);
  });

  it('persists only the fill order and per-passage fields, not derived state', async () => {
    useProgress.getState().fill(lp, 3);
    useProgress.getState().setViewport(id, { zoom: 3, cx: 400, cy: 300 });
    const raw = await AsyncStorage.getItem('selah.progress');
    const saved = JSON.parse(raw!);
    expect(Object.keys(saved.state)).toEqual(['byPassage']);
    expect(saved.state.byPassage[id].order).toEqual([3]);
    expect(saved.state.byPassage[id].viewport).toEqual({ zoom: 3, cx: 400, cy: 300 });
  });

  it('restores the same state after a restart, including the zoom level', async () => {
    useProgress.getState().fill(lp, 3);
    useProgress.getState().fill(lp, 9);
    useProgress.getState().setViewport(id, { zoom: 5, cx: 100, cy: 200 });
    // Simulate a cold start: wipe memory (which writes an empty state), then restore the saved bytes.
    const saved = await AsyncStorage.getItem('selah.progress');
    useProgress.setState({ byPassage: {}, derived: {} });
    await AsyncStorage.setItem('selah.progress', saved!);
    await useProgress.persist.rehydrate();
    useProgress.getState().ensure(lp);
    const p = useProgress.getState().byPassage[id]!;
    expect(p.order).toEqual([3, 9]);
    expect(p.viewport.zoom).toBe(5);
    expect(useProgress.getState().derived[id]!.filledCount).toBe(2);
  });

  it('resets a passage whose content changed', () => {
    useProgress.getState().fill(lp, 3);
    const changed = readPsalm23();
    changed.regions[0]!.n = changed.regions[0]!.n === 1 ? 2 : 1;
    const lp2 = { ...lp, key: 'different' };
    useProgress.getState().ensure(lp2);
    expect(useProgress.getState().byPassage[id]!.order).toEqual([]);
  });

  it('dev menu fills all but the last 5 regions', () => {
    useProgress.getState().devFillAllBut(lp, 5);
    expect(useProgress.getState().derived[id]!.filledCount).toBe(366);
    const remaining = Array.from(useProgress.getState().derived[id]!.remaining).reduce(
      (a, b) => a + b,
      0,
    );
    expect(remaining).toBe(5);
  });
});

describe('settings store', () => {
  it('defaults Show matching areas to on and theme to system', () => {
    const s = useSettings.getState();
    expect(s.showMatching).toBe(true);
    expect(s.theme).toBe('system');
    expect(s.hasFilledOnce).toBe(false);
  });
});

describe('sheet guard', () => {
  it('ignores Keep coloring for 700ms after an automatic open only', () => {
    expect(isGuarded(1000, 1000 + SHEET_GUARD_MS - 1)).toBe(true);
    expect(isGuarded(1000, 1000 + SHEET_GUARD_MS)).toBe(false);
    expect(isGuarded(0, 5)).toBe(false);
  });
});
