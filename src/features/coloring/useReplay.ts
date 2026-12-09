import { useCallback, useEffect, useRef, useState } from 'react';
import { REPLAY_MS, replayCount } from '@/game/replay';

/** Re-render at most this often during the replay (each step re-records the base picture). */
const STEP_MS = 33;

export interface Replay {
  /** Regions shown so far, or null when no replay is running. */
  shown: number | null;
  start(): void;
  /** Ends the replay now (tap to skip). Calls onDone. */
  skip(): void;
}

/** Drives the completion replay: refills `total` regions over REPLAY_MS, then calls onDone. */
export function useReplay(total: number, onDone: () => void): Replay {
  const [shown, setShown] = useState<number | null>(null);
  const frame = useRef<number | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  const stopFrames = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  const finish = useCallback(() => {
    stopFrames();
    setShown(null);
    done.current();
  }, []);

  const start = useCallback(() => {
    stopFrames();
    const t0 = Date.now();
    let last = -Infinity;
    setShown(0);
    const step = () => {
      const now = Date.now();
      const elapsed = now - t0;
      if (elapsed >= REPLAY_MS) {
        frame.current = null;
        finish();
        return;
      }
      if (now - last >= STEP_MS) {
        last = now;
        setShown(replayCount(total, elapsed));
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [finish, total]);

  useEffect(() => stopFrames, []);

  return { shown, start, skip: finish };
}
