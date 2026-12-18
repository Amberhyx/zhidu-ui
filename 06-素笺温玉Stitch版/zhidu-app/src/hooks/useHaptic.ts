import { useCallback } from 'react';

export interface HapticController {
  readonly triggerHaptic: () => void;
}

export function useHaptic(enabled: boolean): HapticController {
  const triggerHaptic = useCallback(() => {
    if (!enabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
  }, [enabled]);

  return { triggerHaptic };
}
