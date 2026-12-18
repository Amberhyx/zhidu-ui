import React from 'react';
import { FONT_SIZE_LABELS, FONT_SIZE_STEPS, FontSizeStep, ME_COPY } from '../data/mockData';

export interface FontSizeStepperProps {
  readonly size: FontSizeStep;
  readonly onShrink: () => void;
  readonly onEnlarge: () => void;
}

export const FontSizeStepper: React.FC<Readonly<FontSizeStepperProps>> = ({
  size,
  onShrink,
  onEnlarge,
}) => {
  const minSize = FONT_SIZE_STEPS[0];
  const maxSize = FONT_SIZE_STEPS[FONT_SIZE_STEPS.length - 1];

  return (
    <div className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-3">
      <div className="font-bold text-[1.05rem] text-ink dark:text-hc-ink">
        {ME_COPY.fontSizeLabel}
      </div>

      <div className="grid grid-cols-3 gap-2.5 items-stretch">
        <button
          type="button"
          disabled={size <= minSize}
          onClick={onShrink}
          className="min-h-[3.5rem] px-3 py-2 rounded-2xl bg-pebble dark:bg-hc-pebble border border-hairline dark:border-hc-ink font-bold text-[1rem] text-ink dark:text-hc-ink disabled:opacity-45"
        >
          {ME_COPY.shrinkLabel}
        </button>

        <div className="min-h-[3.5rem] px-2 py-2 rounded-2xl bg-jade-tint dark:bg-hc-jade-tint flex items-center justify-center text-center font-bold text-[0.95rem] text-jade dark:text-hc-jade tabular-nums">
          {FONT_SIZE_LABELS[size]}
        </div>

        <button
          type="button"
          disabled={size >= maxSize}
          onClick={onEnlarge}
          className="min-h-[3.5rem] px-3 py-2 rounded-2xl bg-pebble dark:bg-hc-pebble border border-hairline dark:border-hc-ink font-bold text-[1rem] text-ink dark:text-hc-ink disabled:opacity-45"
        >
          {ME_COPY.enlargeLabel}
        </button>
      </div>

      <div className="p-3.5 rounded-2xl bg-pebble/60 dark:bg-hc-pebble text-[1rem] leading-relaxed text-ink dark:text-hc-ink">
        {ME_COPY.fontPreviewSentence}
      </div>
    </div>
  );
};
