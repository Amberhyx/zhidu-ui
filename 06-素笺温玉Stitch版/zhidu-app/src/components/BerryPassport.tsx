import React from 'react';
import { PillButton } from './PillButton';

export interface BerryPassportProps {
  readonly title: string;
  readonly countText: string;
  readonly actionLabel: string;
  readonly onInspect: () => void;
}

export const BerryPassport: React.FC<Readonly<BerryPassportProps>> = ({
  title,
  countText,
  actionLabel,
  onInspect,
}) => {
  return (
    <div className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex items-center justify-between gap-3 flex-wrap">
      <div>
        <div className="text-[0.9rem] text-stone dark:text-hc-stone">{title}</div>
        <div className="font-bold text-[1.4rem] text-jade dark:text-hc-jade tabular-nums pt-0.5">
          {countText}
        </div>
      </div>
      <PillButton label={actionLabel} variant="jadeTint" onClick={onInspect} />
    </div>
  );
};
