import { useEffect, useState } from 'react';
import { useProgress } from './progress';
import { useSettings } from './settings';

/** True once both persisted stores have loaded from storage. */
export function useHydrated(): boolean {
  const [done, setDone] = useState(
    () => useProgress.persist.hasHydrated() && useSettings.persist.hasHydrated(),
  );
  useEffect(() => {
    if (done) return;
    const check = () => {
      if (useProgress.persist.hasHydrated() && useSettings.persist.hasHydrated()) setDone(true);
    };
    const a = useProgress.persist.onFinishHydration(check);
    const b = useSettings.persist.onFinishHydration(check);
    check();
    return () => {
      a();
      b();
    };
  }, [done]);
  return done;
}
