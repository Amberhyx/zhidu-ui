import React from 'react';

export interface ReceiptCardProps {
  readonly itemLabel: string;
  readonly itemName: string;
  readonly amountLabel: string;
  readonly amountText: string;
  readonly demoTag: string;
  readonly payeeText: string;
  readonly payeeAction: string;
}

export const ReceiptCard: React.FC<Readonly<ReceiptCardProps>> = ({
  itemLabel,
  itemName,
  amountLabel,
  amountText,
  demoTag,
  payeeText,
  payeeAction,
}) => {
  return (
    <div className="mx-5 p-5 rounded-[1.5rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-4">
      <div className="pb-3 border-b border-hairline dark:border-hc-ink">
        <div className="text-[0.9rem] text-stone dark:text-hc-stone">{itemLabel}</div>
        <div className="font-bold text-[1.2rem] text-ink dark:text-hc-ink pt-1 break-words">
          {itemName}
        </div>
      </div>

      <div className="pb-3 border-b border-hairline dark:border-hc-ink">
        <div className="text-[0.9rem] text-stone dark:text-hc-stone">{amountLabel}</div>
        <div className="flex items-baseline gap-2.5 pt-1 flex-wrap">
          <span className="font-bold text-[1.8rem] text-ink dark:text-hc-ink tabular-nums">
            {amountText}
          </span>
          <span className="text-[0.9rem] text-stone dark:text-hc-stone">（{demoTag}）</span>
        </div>
      </div>

      <div className="px-4 py-3 rounded-2xl bg-cinnabar-tint dark:bg-hc-cinnabar-tint text-cinnabar dark:text-hc-cinnabar flex items-center justify-between gap-2 flex-wrap font-bold text-[1rem]">
        <span>{payeeText}</span>
        <span>{payeeAction}</span>
      </div>
    </div>
  );
};
