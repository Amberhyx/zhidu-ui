import React from 'react';
import { PhoneAidCheck } from '../data/mockData';
import { IconGlyph } from './IconGlyph';
import { ReadAloudButton } from './ReadAloudButton';
import { TactileButton } from './TactileButton';

export interface StatusCheckItemProps {
  readonly item: PhoneAidCheck;
  readonly onAction: (item: PhoneAidCheck) => void;
  readonly showReadAloud?: boolean;
}

export const StatusCheckItem: React.FC<Readonly<StatusCheckItemProps>> = ({
  item,
  onAction,
  showReadAloud = false,
}) => {
  return (
    <div className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-3">
      <div className="flex items-start gap-3.5">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            item.isAttention
              ? 'bg-cinnabar-tint dark:bg-hc-cinnabar-tint text-cinnabar dark:text-hc-cinnabar'
              : 'bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade'
          }`}
        >
          <IconGlyph name={item.icon} className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-[1.1rem] text-ink dark:text-hc-ink leading-snug break-words">
            {item.statusTitle}
          </h2>
          <p className="text-[0.9rem] text-stone dark:text-hc-stone leading-relaxed pt-1 break-words">
            {item.detail}
          </p>
        </div>
      </div>

      {showReadAloud ? (
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex-1 min-w-[11rem]">
            <TactileButton
              label={item.actionLabel}
              icon="settings"
              variant="secondary"
              onClick={() => onAction(item)}
            />
          </div>
          <ReadAloudButton
            text={`${item.statusTitle}。${item.detail}`}
            speechId={`aid-${item.id}`}
          />
        </div>
      ) : (
        <TactileButton
          label={item.actionLabel}
          icon="settings"
          variant="secondary"
          onClick={() => onAction(item)}
        />
      )}
    </div>
  );
};
