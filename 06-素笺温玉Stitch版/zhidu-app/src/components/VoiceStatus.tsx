import React from 'react';
import { CALL_COPY } from '../data/mockData';
import { OrbAvatar } from './OrbAvatar';

export interface VoiceStatusProps {
  readonly isPaused: boolean;
}

const BAR_HEIGHTS = ['h-4', 'h-7', 'h-9', 'h-6', 'h-8'];

export const VoiceStatus: React.FC<Readonly<VoiceStatusProps>> = ({ isPaused }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div aria-hidden="true" className="flex items-center gap-1.5 h-10 shrink-0">
          {BAR_HEIGHTS.map((heightClass, index) => (
            <span
              key={heightClass + index}
              style={isPaused ? undefined : { animationDelay: `${index * 140}ms` }}
              className={`w-1.5 rounded-full bg-jade dark:bg-hc-jade ${heightClass} ${
                isPaused ? 'opacity-40' : 'voice-wave-bar'
              }`}
            />
          ))}
        </div>
        <span className="font-bold text-[1.05rem] text-ink dark:text-hc-ink leading-snug break-words">
          {isPaused ? CALL_COPY.pausedText : CALL_COPY.listeningText}
        </span>
      </div>

      <OrbAvatar size="md" active={!isPaused} />
    </div>
  );
};
