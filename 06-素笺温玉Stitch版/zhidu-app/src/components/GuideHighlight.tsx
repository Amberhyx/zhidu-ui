import React from 'react';
import { GuideMode } from '../data/mockData';
import { IconGlyph } from './IconGlyph';

export interface GuideHighlightProps {
  readonly badge: string;
  readonly active: boolean;
  readonly children: React.ReactNode;
  readonly mode: GuideMode;
}

export const GuideHighlight: React.FC<Readonly<GuideHighlightProps>> = ({
  badge,
  active,
  children,
  mode,
}) => {
  if (!active) {
    return <div className="px-4 py-3.5">{children}</div>;
  }

  return (
    <div
      className={`relative px-4 py-4 rounded-2xl border-[3px] border-jade dark:border-hc-jade bg-jade-tint/40 dark:bg-hc-jade-tint/50 ${
        mode === 'simplify' ? 'ring-4 ring-jade/20 dark:ring-hc-jade/30' : ''
      }`}
    >
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-jade dark:bg-hc-jade text-white font-semibold text-[0.9rem] mb-2">
        <IconGlyph name="hand" className="w-4 h-4" />
        <span>{badge}</span>
      </span>
      {children}
    </div>
  );
};
