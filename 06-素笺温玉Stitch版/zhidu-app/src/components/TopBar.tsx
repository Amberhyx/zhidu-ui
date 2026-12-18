import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { APP_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';
import { ReadAloudButton } from './ReadAloudButton';

export interface TopBarProps {
  readonly title?: string;
  readonly isHome?: boolean;
  readonly showBack?: boolean;
  readonly backTo?: string;
  readonly backLabel?: string;
  readonly readAloudText: string;
  readonly rightActions?: React.ReactNode;
}

export const TopBar: React.FC<Readonly<TopBarProps>> = ({
  title,
  isHome = false,
  showBack = false,
  backTo,
  backLabel = APP_COPY.backLabel,
  readAloudText,
  rightActions,
}) => {
  const navigate = useNavigate();
  const { haptic } = useZhiduApp();

  return (
    <header className="w-full pt-3 pb-2 px-5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {isHome ? (
          <Link
            to="/"
            onClick={() => haptic.triggerHaptic()}
            className="inline-flex items-center gap-2 min-h-[3.25rem] pr-2 font-bold text-[1.2rem] text-jade dark:text-hc-jade shrink-0"
          >
            <IconGlyph name="leaf" className="w-7 h-7" />
            <span>{APP_COPY.brandName}</span>
          </Link>
        ) : showBack ? (
          <button
            type="button"
            onClick={() => {
              haptic.triggerHaptic();
              if (backTo) {
                navigate(backTo);
              } else {
                navigate(-1);
              }
            }}
            className="inline-flex items-center gap-1 min-h-[3.25rem] px-3.5 py-2 rounded-full bg-pebble dark:bg-hc-pebble border border-hairline dark:border-hc-ink text-ink dark:text-hc-ink font-semibold text-[0.9rem] whitespace-nowrap"
          >
            <IconGlyph name="back" className="w-5 h-5" />
            <span>{backLabel}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 min-h-[3.25rem]">
            <Link
              to="/"
              aria-label="回到智渡首页"
              onClick={() => haptic.triggerHaptic()}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full text-jade dark:text-hc-jade"
            >
              <IconGlyph name="leaf" className="w-6 h-6" />
            </Link>
            {title ? (
              <h1 className="font-bold text-[1.35rem] leading-tight text-ink dark:text-hc-ink">
                {title}
              </h1>
            ) : null}
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap justify-end ml-auto">
          {rightActions}
          <ReadAloudButton text={readAloudText} />
        </div>
      </div>

      {showBack && title ? (
        <h1 className="font-bold text-[1.45rem] leading-tight text-ink dark:text-hc-ink pt-1">
          {title}
        </h1>
      ) : null}
    </header>
  );
};
