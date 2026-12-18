import React from 'react';
import { IconGlyph } from './IconGlyph';

export interface GuardNoticeProps {
  readonly message: string;
}

export const GuardNotice: React.FC<Readonly<GuardNoticeProps>> = ({ message }) => {
  return (
    <div className="mx-5 p-4 rounded-[1.35rem] bg-jade-tint dark:bg-hc-jade-tint border border-hairline dark:border-hc-jade flex items-start gap-3">
      <IconGlyph name="shield" className="w-6 h-6 text-jade dark:text-hc-jade mt-0.5" />
      <p className="text-[1rem] leading-relaxed text-ink dark:text-hc-ink break-words">
        {message}
      </p>
    </div>
  );
};
