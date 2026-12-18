import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PREFERENCES,
  FONT_SIZE_STEPS,
  FontSizeStep,
  OrbSideOption,
  PreferencesState,
  SpeechRateOption,
} from '../data/mockData';

const STORAGE_KEY = 'zhidu.linen.v1';

function loadPreferences(): PreferencesState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<PreferencesState>;
    const size = FONT_SIZE_STEPS.includes(parsed.size as FontSizeStep)
      ? (parsed.size as FontSizeStep)
      : DEFAULT_PREFERENCES.size;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      size,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export interface PreferencesController {
  readonly prefs: PreferencesState;
  readonly shrinkFont: () => void;
  readonly enlargeFont: () => void;
  readonly cycleFont: () => FontSizeStep;
  readonly setRate: (rate: SpeechRateOption) => void;
  readonly setSide: (side: OrbSideOption) => void;
  readonly toggleSwitch: (key: 'contrast' | 'autoRead' | 'haptic' | 'quiet' | 'listServices') => void;
  readonly resetAll: () => void;
}

export function usePreferences(): PreferencesController {
  const [prefs, setPrefs] = useState<PreferencesState>(loadPreferences);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--zhidu-font-size', `${prefs.size}px`);
    root.classList.toggle('dark', prefs.contrast);
    root.classList.toggle('motion-off', prefs.quiet);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors in restricted webviews.
    }
  }, [prefs]);

  const shrinkFont = useCallback(() => {
    setPrefs((prev) => {
      const idx = FONT_SIZE_STEPS.indexOf(prev.size);
      const next = FONT_SIZE_STEPS[Math.max(0, idx - 1)];
      return { ...prev, size: next };
    });
  }, []);

  const enlargeFont = useCallback(() => {
    setPrefs((prev) => {
      const idx = FONT_SIZE_STEPS.indexOf(prev.size);
      const next = FONT_SIZE_STEPS[Math.min(FONT_SIZE_STEPS.length - 1, idx + 1)];
      return { ...prev, size: next };
    });
  }, []);

  const cycleFont = useCallback(() => {
    let nextSize: FontSizeStep = prefs.size;
    setPrefs((prev) => {
      const idx = FONT_SIZE_STEPS.indexOf(prev.size);
      nextSize = FONT_SIZE_STEPS[(idx + 1) % FONT_SIZE_STEPS.length];
      return { ...prev, size: nextSize };
    });
    return nextSize;
  }, [prefs.size]);

  const setRate = useCallback((rate: SpeechRateOption) => {
    setPrefs((prev) => ({ ...prev, rate }));
  }, []);

  const setSide = useCallback((side: OrbSideOption) => {
    setPrefs((prev) => ({ ...prev, side }));
  }, []);

  const toggleSwitch = useCallback(
    (key: 'contrast' | 'autoRead' | 'haptic' | 'quiet' | 'listServices') => {
      setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    [],
  );

  const resetAll = useCallback(() => {
    setPrefs(DEFAULT_PREFERENCES);
  }, []);

  return {
    prefs,
    shrinkFont,
    enlargeFont,
    cycleFont,
    setRate,
    setSide,
    toggleSwitch,
    resetAll,
  };
}
