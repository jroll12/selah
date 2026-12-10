import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Share } from 'react-native';
import { loadPassage } from '../content/load';
import { CompletionModal } from '../features/completion/CompletionModal';
import { ShareModal } from '../features/completion/ShareModal';
import { emptyProgress, useProgress } from '../store/progress';
import { useSession } from '../store/session';
import { readPsalm23 } from '../test-utils/helpers';

jest.mock('@/ui/Icon', () => ({ Icon: () => null }));
jest.mock('@/features/library/Thumbnail', () => ({ Thumbnail: () => null }));
jest.mock('@/features/completion/exportArt', () => ({
  saveArt: jest.fn(async () => ({ ok: true, message: 'Saved to Photos' })),
  printArt: jest.fn(async () => ({ ok: true, message: '' })),
  shareArt: jest.fn(async () => ({ ok: true, message: '' })),
}));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => false }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const exportArt = require('@/features/completion/exportArt') as {
  saveArt: jest.Mock;
  printArt: jest.Mock;
  shareArt: jest.Mock;
};

const lp = loadPassage(readPsalm23());
const id = lp.passage.id;
const order = Array.from({ length: lp.geometry.count }, (_, i) => i);

function seed(reflection: Partial<ReturnType<typeof emptyProgress>['reflection']> = {}) {
  const base = emptyProgress(lp);
  useProgress.setState({
    byPassage: {
      [id]: { ...base, order, completedAt: 1, reflection: { ...base.reflection, ...reflection } },
    },
    derived: {},
  });
}

beforeEach(() => {
  useSession.getState().reset();
  seed();
  jest.clearAllMocks();
});

describe('CompletionModal', () => {
  it('renders nothing while the modal is not open', async () => {
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
    expect(screen.queryByText('Psalm 23 complete')).toBeNull();
  });

  it('shows the title, translation and every action when open', async () => {
    useSession.getState().setModal('complete');
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
    expect(screen.getByRole('header', { name: 'Psalm 23 complete' })).toBeTruthy();
    expect(screen.getByText('Berean Standard Bible')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Watch replay' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Read the passage' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save picture' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Print picture and passage' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('Share sends the drawing alone, without any reflection text', async () => {
    seed({ observe: 'Private thought', pray: 'Private prayer' });
    useSession.getState().setModal('complete');
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Share picture' }));
    });
    expect(exportArt.shareArt).toHaveBeenCalledTimes(1);
    expect(exportArt.shareArt).toHaveBeenCalledWith(lp);
  });

  it('close hides the modal and marks the completion seen', async () => {
    useSession.getState().setModal('complete');
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(useSession.getState().modal).toBe('none');
    expect(useProgress.getState().byPassage[id]!.completionSeen).toBe(true);
  });

  it('Read the passage closes the modal, then opens the Passage tab once it has faded', async () => {
    jest.useFakeTimers();
    try {
      useSession.getState().setModal('complete');
      await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Read the passage' }));
      expect(useSession.getState().modal).toBe('none');
      expect(useProgress.getState().byPassage[id]!.completionSeen).toBe(true);
      // The sheet waits for the modal to close, so its heading takes focus last.
      expect(useSession.getState().sheetOpen).toBe(false);
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      const s = useSession.getState();
      expect(s.sheetOpen).toBe(true);
      expect(s.tab).toBe('passage');
    } finally {
      jest.useRealTimers();
    }
  });

  it('Watch replay calls the handler', async () => {
    useSession.getState().setModal('complete');
    const onWatchReplay = jest.fn();
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={onWatchReplay} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Watch replay' }));
    expect(onWatchReplay).toHaveBeenCalledTimes(1);
  });

  it('Save reports the result in a status line', async () => {
    useSession.getState().setModal('complete');
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Save picture' }));
      await new Promise((r) => setTimeout(r, 80));
    });
    expect(exportArt.saveArt).toHaveBeenCalledWith(lp);
    expect(screen.getByText('Saved to Photos')).toBeTruthy();
  });

  it('shows the failure message when saving fails', async () => {
    exportArt.saveArt.mockResolvedValueOnce({
      ok: false,
      message: 'Could not save. Check Photos access in Settings.',
    });
    useSession.getState().setModal('complete');
    await render(<CompletionModal lp={lp} order={order} onWatchReplay={() => {}} />);
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Save picture' }));
      await new Promise((r) => setTimeout(r, 80));
    });
    expect(screen.getByText('Could not save. Check Photos access in Settings.')).toBeTruthy();
  });
});

describe('ShareModal', () => {
  it('renders nothing while the modal is not open', async () => {
    await render(<ShareModal lp={lp} />);
    expect(screen.queryByText('Share reflection')).toBeNull();
  });

  it('defaults Pray off and disables empty sections', async () => {
    seed({ observe: 'God leads me', apply: '', pray: 'Thank you' });
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    const observe = screen.getByRole('switch', { name: 'Observe' });
    const apply = screen.getByRole('switch', { name: 'Apply, Nothing written' });
    const pray = screen.getByRole('switch', { name: 'Pray' });
    expect(observe.props.accessibilityState).toMatchObject({ checked: true, disabled: false });
    expect(apply.props.accessibilityState).toMatchObject({ checked: false, disabled: true });
    expect(pray.props.accessibilityState).toMatchObject({ checked: false, disabled: false });
    expect(screen.getByText(/Psalm 23 \(BSB\)/)).toBeTruthy();
    expect(screen.queryByText(/Thank you/)).toBeNull();
  });

  it('updates the preview when a section is toggled', async () => {
    seed({ observe: 'God leads me', pray: 'Thank you' });
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Pray' }));
    expect(screen.getByText(/Pray Thank you/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('switch', { name: 'Observe' }));
    expect(screen.queryByText(/God leads me/)).toBeNull();
  });

  it('disables Share when nothing is included', async () => {
    seed({ observe: 'God leads me' });
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    const share = screen.getByRole('button', { name: 'Share reflection' });
    expect(share.props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(screen.getByRole('switch', { name: 'Observe' }));
    // The drawing alone is still something to share.
    expect(
      screen.getByRole('button', { name: 'Share reflection' }).props.accessibilityState.disabled,
    ).toBe(false);
    await fireEvent.press(screen.getByRole('switch', { name: 'Drawing' }));
    expect(
      screen.getByRole('button', { name: 'Share reflection' }).props.accessibilityState.disabled,
    ).toBe(true);
    expect(screen.getByText('Nothing selected yet.')).toBeTruthy();
  });

  it('shares the drawing with the chosen text by default', async () => {
    seed({ observe: 'God leads me', pray: 'Thank you' });
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    expect(screen.getByRole('switch', { name: 'Drawing' }).props.accessibilityState).toMatchObject({
      checked: true,
    });
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Share reflection' }));
    });
    // Pray is off by default, so its text must not be sent.
    expect(exportArt.shareArt).toHaveBeenCalledWith(lp, 'Psalm 23 (BSB)\n\nObserve\nGod leads me');
  });

  it('shares only the drawing when no text section is on', async () => {
    seed({ observe: 'God leads me' });
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Observe' }));
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Share reflection' }));
    });
    expect(exportArt.shareArt).toHaveBeenCalledWith(lp, undefined);
  });

  it('shares the previewed text with the native share sheet when the drawing is off', async () => {
    const spy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    seed({ observe: 'God leads me' });
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Drawing' }));
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Share reflection' }));
    });
    expect(spy).toHaveBeenCalledWith({ message: 'Psalm 23 (BSB)\n\nObserve\nGod leads me' });
    expect(exportArt.shareArt).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('close hides the modal', async () => {
    useSession.getState().setModal('share');
    await render(<ShareModal lp={lp} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(useSession.getState().modal).toBe('none');
  });
});
