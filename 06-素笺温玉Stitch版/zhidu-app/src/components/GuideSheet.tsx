import React from 'react';
import { GUIDE_COPY, GuideMode } from '../data/mockData';
import { OrbAvatar } from './OrbAvatar';
import { PillButton } from './PillButton';
import { TactileButton } from './TactileButton';

export interface GuideSheetProps {
  readonly mode: GuideMode;
  readonly isPaused: boolean;
  readonly orbSide: 'left' | 'right';
  readonly onChangeMode: (mode: GuideMode) => void;
  readonly onTogglePause: () => void;
  readonly onEnd: () => void;
}

export const GuideSheet: React.FC<Readonly<GuideSheetProps>> = ({
  mode,
  isPaused,
  orbSide,
  onChangeMode,
  onTogglePause,
  onEnd,
}) => {
  const headline = isPaused ? '悬浮引路已暂停' : GUIDE_COPY.sheetTitleByMode[mode];
  const body = isPaused ? GUIDE_COPY.pausedNotice : GUIDE_COPY.sheetBodyByMode[mode];

  return (
    <div className="mt-auto pt-4 flex flex-col gap-2">
      <div className={`px-5 flex ${orbSide === 'left' ? 'justify-start' : 'justify-end'}`}>
        <div className="flex flex-col items-center gap-1">
          <OrbAvatar size="md" active={!isPaused} />
          <span className="px-2.5 py-0.5 rounded-full bg-jade dark:bg-hc-jade text-white font-semibold text-[0.9rem]">
            {GUIDE_COPY.orbLabel}
          </span>
        </div>
      </div>

      <section
        aria-live="polite"
        className="rounded-t-[1.75rem] bg-card dark:bg-hc-canvas border-t-2 border-x border-hairline dark:border-hc-ink p-5 flex flex-col gap-4"
      >
        <div>
          <h2 className="font-bold text-[1.25rem] text-ink dark:text-hc-ink leading-snug">
            {headline}
          </h2>
          <p className="text-[1rem] text-stone dark:text-hc-stone leading-relaxed pt-1 break-words">
            {body}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {GUIDE_COPY.modes.map((item) => (
            <PillButton
              key={item.id}
              label={item.label}
              icon={item.icon}
              variant={mode === item.id && !isPaused ? 'jade' : 'pebble'}
              onClick={() => onChangeMode(item.id)}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <TactileButton
            label={isPaused ? GUIDE_COPY.resumeLabel : GUIDE_COPY.pauseLabel}
            icon={isPaused ? 'play' : 'pause'}
            variant="secondary"
            onClick={onTogglePause}
          />
          <TactileButton
            label={GUIDE_COPY.endLabel}
            icon="hangup"
            variant="danger"
            onClick={onEnd}
          />
        </div>
      </section>
    </div>
  );
};
