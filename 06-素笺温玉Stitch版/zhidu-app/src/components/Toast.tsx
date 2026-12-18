import React from 'react';

export interface ToastProps {
  readonly message: string | null;
  readonly onDismiss: () => void;
}

export const Toast: React.FC<Readonly<ToastProps>> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[min(90vw,390px)] px-5 py-3.5 rounded-2xl bg-ink text-white dark:bg-hc-ink dark:text-hc-canvas shadow-lg flex items-center justify-between gap-3 text-[0.95rem] leading-snug"
    >
      <span className="break-words">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 min-h-[2.75rem] px-3 rounded-xl bg-white/15 font-semibold text-[0.9rem]"
      >
        知道了
      </button>
    </div>
  );
};
