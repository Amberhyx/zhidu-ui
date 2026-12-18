import React, { createContext, useContext } from 'react';
import { HapticController, useHaptic } from './useHaptic';
import { PreferencesController, usePreferences } from './usePreferences';
import { SpeechController, useSpeech } from './useSpeech';
import { ToastController, useToast } from './useToast';

export interface ZhiduAppContextValue {
  readonly preferences: PreferencesController;
  readonly speech: SpeechController;
  readonly toast: ToastController;
  readonly haptic: HapticController;
}

const ZhiduAppContext = createContext<ZhiduAppContextValue | null>(null);

export interface ZhiduProviderProps {
  readonly children: React.ReactNode;
}

export const ZhiduProvider: React.FC<Readonly<ZhiduProviderProps>> = ({ children }) => {
  const preferences = usePreferences();
  const toast = useToast();
  const haptic = useHaptic(preferences.prefs.haptic);
  const speech = useSpeech(preferences.prefs.rate, toast.showToast);

  return (
    <ZhiduAppContext.Provider value={{ preferences, speech, toast, haptic }}>
      {children}
    </ZhiduAppContext.Provider>
  );
};

export function useZhiduApp(): ZhiduAppContextValue {
  const ctx = useContext(ZhiduAppContext);
  if (!ctx) {
    throw new Error('useZhiduApp must be used inside ZhiduProvider');
  }
  return ctx;
}
