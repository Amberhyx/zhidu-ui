import { useCallback, useState } from 'react';

export interface FraudPracticeController {
  readonly step: number;
  readonly exitModalOpen: boolean;
  readonly requestExit: () => void;
  readonly cancelExit: () => void;
  readonly advanceStep: () => void;
}

export function useFraudPractice(): FraudPracticeController {
  const [step, setStep] = useState(3);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const requestExit = useCallback(() => setExitModalOpen(true), []);
  const cancelExit = useCallback(() => setExitModalOpen(false), []);
  const advanceStep = useCallback(() => {
    setStep((s) => (s >= 6 ? 1 : s + 1));
  }, []);

  return { step, exitModalOpen, requestExit, cancelExit, advanceStep };
}
