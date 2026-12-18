import React from 'react';
import { APP_COPY } from '../data/mockData';
import { TactileButton } from './TactileButton';

export interface ConfirmModalProps {
  readonly open: boolean;
  readonly title: string;
  readonly description: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export const ConfirmModal: React.FC<Readonly<ConfirmModalProps>> = ({
  open,
  title,
  description,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-5"
    >
      <div className="w-full max-w-[390px] rounded-[1.5rem] bg-card dark:bg-hc-canvas border-2 border-hairline dark:border-hc-ink p-6 flex flex-col gap-4">
        <h2
          id="confirm-modal-title"
          className="font-bold text-[1.35rem] leading-snug text-ink dark:text-hc-ink"
        >
          {title}
        </h2>
        <p className="text-[1rem] leading-relaxed text-stone dark:text-hc-stone">{description}</p>
        <div className="flex flex-col gap-3 pt-2">
          <TactileButton label={APP_COPY.confirmOkLabel} variant="primary" onClick={onConfirm} />
          <TactileButton label={APP_COPY.confirmCancelLabel} variant="outline" onClick={onCancel} />
        </div>
      </div>
    </div>
  );
};
