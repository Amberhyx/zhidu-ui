import { useCallback, useEffect, useState } from 'react';
import { APP_COPY, SpeechRateOption } from '../data/mockData';

export interface SpeechController {
  readonly speakingId: string | null;
  readonly speak: (text: string, id?: string, silentOnMissing?: boolean) => void;
  readonly stopSpeech: () => void;
}

const RATE_MULTIPLIERS: Record<SpeechRateOption, number> = {
  0: 0.72,
  1: 0.94,
  2: 1.15,
};

export function useSpeech(
  rate: SpeechRateOption,
  onFallbackToast: (msg: string) => void,
): SpeechController {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const stopSpeech = useCallback(() => {
    setSpeakingId(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => stopSpeech, [stopSpeech]);

  const speak = useCallback(
    (text: string, id = 'page', silentOnMissing = false) => {
      if (speakingId === id) {
        stopSpeech();
        return;
      }
      stopSpeech();
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (!silentOnMissing) onFallbackToast(APP_COPY.voiceUnavailableToast);
        return;
      }
      const synth = window.speechSynthesis;
      const voices = synth.getVoices();
      const zhVoice = voices.find((v) => /^(zh|cmn)/i.test(v.lang));
      if (voices.length > 0 && !zhVoice) {
        if (!silentOnMissing) onFallbackToast(APP_COPY.voiceUnavailableToast);
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      if (zhVoice) utter.voice = zhVoice;
      utter.lang = 'zh-CN';
      utter.rate = RATE_MULTIPLIERS[rate];
      setSpeakingId(id);
      utter.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      utter.onerror = () => {
        setSpeakingId((cur) => (cur === id ? null : cur));
        if (!silentOnMissing) onFallbackToast(APP_COPY.voiceUnavailableToast);
      };
      synth.speak(utter);
    },
    [onFallbackToast, rate, speakingId, stopSpeech],
  );

  return { speakingId, speak, stopSpeech };
}
