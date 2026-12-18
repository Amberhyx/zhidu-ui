import { useCallback, useEffect, useState } from 'react';

export interface ToastController {
  readonly message: string | null;
  readonly showToast: (msg: string) => void;
  readonly clearToast: () => void;
}

export function useToast(): ToastController {
  const [message, setMessage] = useState<string | null>(null);

  const clearToast = useCallback(() => {
    setMessage(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setMessage(msg);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => {
      setMessage(null);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [message]);

  return { message, showToast, clearToast };
}
