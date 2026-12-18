import { useCallback, useState } from 'react';
import { GuideMode } from '../data/mockData';

export interface GuideOverlayController {
  readonly mode: GuideMode;
  readonly isPaused: boolean;
  readonly setMode: (mode: GuideMode) => void;
  readonly togglePause: () => void;
}

export function useGuideOverlay(): GuideOverlayController {
  const [mode, setMode] = useState<GuideMode>('point');
  const [isPaused, setIsPaused] = useState(false);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  return { mode, isPaused, setMode, togglePause };
}
