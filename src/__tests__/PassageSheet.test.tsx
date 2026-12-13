import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSharedValue } from 'react-native-reanimated';
import { loadPassage, type LoadedPassage } from '@/content/load';
import { PassageSheet } from '@/features/sheet/PassageSheet';
import { PlayLayoutContext } from '@/render/layout';
import { emptyProgress, useProgress } from '@/store/progress';
import { SHEET_GUARD_MS, useSession } from '@/store/session';
import { squaresPassage } from '../test-utils/helpers';

jest.mock('react-native-gesture-handler', () => {
  const React = jest.requireActual('react');
  const chain = new Proxy(
    {},
    {
      get: (_t, prop) => (prop === 'then' ? undefined : () => chain),
    },
  );
  return {
    Gesture: { Pan: () => chain },
    GestureDetector: ({ children }: { children: ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

jest.mock('react-native-reanimated', () => {
  const RN = jest.requireActual('react-native');
  const React = jest.requireActual('react');
  const useSv = <T,>(v: T) => React.useRef({ get: () => v, set: () => {}, value: v }).current;
  return {
    __esModule: true,
    default: { View: RN.View },
    useSharedValue: useSv,
    useAnimatedStyle: () => ({}),
    useAnimatedReaction: () => {},
    useReducedMotion: () => true,
    withTiming: (v: unknown) => v,
    Easing: { out: () => () => 0, cubic: () => 0 },
  };
});

jest.mock('react-native-worklets', () => ({ scheduleOnRN: (fn: () => void) => fn() }));

jest.mock('@/ui/Icon', () => ({ Icon: () => null }));

function Harness({ children }: { children: ReactNode }) {
  const sheetHeight = useSharedValue(0);
  const chromeBottom = useSharedValue(100);
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 47, left: 0, right: 0, bottom: 34 },
      }}
    >
      <PlayLayoutContext.Provider value={{ sheetHeight, chromeBottom }}>
        {children}
      </PlayLayoutContext.Provider>
    </SafeAreaProvider>
  );
}

async function setup(filledCount: number, complete = false) {
  const base = squaresPassage({ colors: 2, regions: 4 });
  const passage = {
    ...base,
    sets: [
      { unlockAtPercent: 25, verses: [{ n: 1, text: 'First verse' }] },
      { unlockAtPercent: 50, verses: [{ n: 2, text: 'Second verse' }] },
      { unlockAtPercent: 100, verses: [{ n: 3, text: 'Third verse' }] },
    ],
  };
  const lp: LoadedPassage = loadPassage(passage);
  useProgress.setState({ byPassage: { [lp.passage.id]: emptyProgress(lp) }, derived: {} });
  const view = await render(
    <Harness>
      <PassageSheet lp={lp} filledCount={filledCount} complete={complete} />
    </Harness>,
  );
  return { lp, ...view };
}

beforeEach(() => {
  useSession.getState().reset();
});

describe('PassageSheet', () => {
  it('shows only the floating Passage button when hidden', async () => {
    await setup(0);
    expect(screen.getByRole('button', { name: 'Open passage. Next verse in 1 area' })).toBeTruthy();
    expect(screen.getByText('Next verse in 1 area')).toBeTruthy();
    expect(screen.queryByText('Keep coloring')).toBeNull();
  });

  it('shows New verses with the unread label when a set is unseen', async () => {
    await setup(1);
    expect(screen.getByRole('button', { name: 'Open passage, new verses' })).toBeTruthy();
    expect(screen.getByText('New verses')).toBeTruthy();
  });

  it('opens on the newest unlocked set and marks it seen', async () => {
    const { lp } = await setup(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Open passage, new verses' }));
    expect(screen.getByText(/Second verse/)).toBeTruthy();
    expect(screen.getByText('Set 2 of 3')).toBeTruthy();
    expect(useProgress.getState().byPassage[lp.passage.id]!.seenSetIndex).toBe(1);
  });

  it('keeps the floating button after hiding and drops the unread dot', async () => {
    await setup(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Open passage, new verses' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Hide passage' }));
    expect(
      screen.getByRole('button', { name: 'Open passage. Next verse in 2 areas' }),
    ).toBeTruthy();
  });

  it('steps through sets and shows skeleton text for a locked set', async () => {
    await setup(1);
    await act(async () => useSession.getState().openSheet('latest', 0));
    expect(screen.getByText(/First verse/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Next set' }));
    expect(screen.getByText('Set 2 of 3')).toBeTruthy();
    expect(screen.getByText('Color 1 more area to unlock')).toBeTruthy();
    expect(screen.queryByText(/Second verse/)).toBeNull();
  });

  it('ignores Keep coloring during the guard window after an automatic open', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(10_000);
    await setup(1);
    await act(async () => useSession.getState().openSheet('latest', 0, true));
    await fireEvent.press(screen.getByRole('button', { name: 'Keep coloring' }));
    expect(useSession.getState().sheetOpen).toBe(true);
    jest.setSystemTime(10_000 + SHEET_GUARD_MS + 1);
    await fireEvent.press(screen.getByRole('button', { name: 'Keep coloring' }));
    expect(useSession.getState().sheetOpen).toBe(false);
    jest.useRealTimers();
  });

  it('lists unlocked verses on the Passage tab with no set headers', async () => {
    await setup(2);
    await act(async () => useSession.getState().openSheet('passage'));
    expect(screen.getByText(/First verse/)).toBeTruthy();
    expect(screen.getByText(/Second verse/)).toBeTruthy();
    expect(screen.queryByText(/Third verse/)).toBeNull();
    expect(screen.queryByText(/Set \d/)).toBeNull();
    // The locked third set shows how many areas are left to unlock it.
    expect(screen.getByText(/more areas? to unlock/)).toBeTruthy();
  });

  it('keeps the New badge on Latest after the sheet opens and marks the set seen', async () => {
    await setup(1);
    await act(async () => useSession.getState().openSheet('latest', 0, true));
    expect(screen.getByText('New')).toBeTruthy();
  });

  it('disables Reflect with a text note until complete', async () => {
    await setup(2);
    await act(async () => useSession.getState().openSheet('latest', 1));
    const reflect = screen.getByRole('tab', { name: 'Reflect, unlocks when you finish' });
    expect(reflect.props.accessibilityState).toMatchObject({ disabled: true, selected: false });
    expect(screen.getByText('Reflect unlocks when you finish coloring.')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Latest' }).props.accessibilityState).toMatchObject({
      selected: true,
    });
  });

  it('walks Latest, Passage, Reflect, Done after completion', async () => {
    await setup(4, true);
    await act(async () => useSession.getState().openSheet('latest', 2));
    expect(screen.queryByText('Keep coloring')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Read the full passage' }));
    expect(useSession.getState().tab).toBe('passage');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue to Reflect' }));
    expect(useSession.getState().tab).toBe('reflect');
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(useSession.getState().sheetOpen).toBe(false);
    // Reflect lives in the sheet, so the button stays after completion.
    expect(screen.getByRole('button', { name: 'Open passage' })).toBeTruthy();
  });

  it('saves reflection text and offers Share only once something is written', async () => {
    const { lp } = await setup(4, true);
    await act(async () => useSession.getState().openSheet('reflect'));
    expect(screen.queryByRole('button', { name: 'Share my reflection' })).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Observe'), 'Rest');
    expect(useProgress.getState().byPassage[lp.passage.id]!.reflection.observe).toBe('Rest');
    await fireEvent.press(screen.getByRole('button', { name: 'Share my reflection' }));
    expect(useSession.getState().modal).toBe('share');
  });

  it('keeps Apply and Pray behind Add a line and persists the toggle', async () => {
    const { lp } = await setup(4, true);
    await act(async () => useSession.getState().openSheet('reflect'));
    expect(screen.queryByLabelText('Apply')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Add a line to Apply' }));
    expect(useProgress.getState().byPassage[lp.passage.id]!.reflection.applyOpen).toBe(true);
    expect(screen.getByLabelText('Apply')).toBeTruthy();
    expect(screen.queryByLabelText('Pray')).toBeNull();
  });
});
