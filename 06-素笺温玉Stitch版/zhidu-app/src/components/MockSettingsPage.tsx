import React from 'react';
import { GUIDE_COPY, GuideMode, MockSettingRow } from '../data/mockData';
import { GuideHighlight } from './GuideHighlight';
import { IconGlyph } from './IconGlyph';

export interface MockSettingsPageProps {
  readonly title: string;
  readonly rows: readonly MockSettingRow[];
  readonly mode: GuideMode;
  readonly isPaused: boolean;
  readonly onTapTarget: () => void;
}

export const MockSettingsPage: React.FC<Readonly<MockSettingsPageProps>> = ({
  title,
  rows,
  mode,
  isPaused,
  onTapTarget,
}) => {
  const simplified = mode === 'simplify' && !isPaused;

  return (
    <section className="px-5 flex flex-col gap-2">
      <h2 className="font-bold text-[1.25rem] text-ink dark:text-hc-ink">{title}</h2>
      <div className="rounded-[1.5rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink overflow-hidden">
        {rows.map((row, idx) => {
          const isTarget = Boolean(row.isTarget) && !isPaused;
          const dimRow = simplified && !row.isTarget;

          const inner = (
            <div
              onClick={row.isTarget ? onTapTarget : undefined}
              className={`flex flex-col gap-2.5 ${dimRow ? 'opacity-35' : ''} ${
                row.isTarget ? 'cursor-pointer' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 font-bold text-[1.05rem] text-ink dark:text-hc-ink">
                  <IconGlyph name={row.icon} className="w-5 h-5 text-jade dark:text-hc-jade" />
                  <span>{row.label}</span>
                </div>
                <span className="font-semibold text-[0.95rem] text-jade dark:text-hc-jade tabular-nums">
                  {row.valueText}
                </span>
              </div>

              {typeof row.progressPercent === 'number' ? (
                <div className="w-full h-5 rounded-full bg-pebble dark:bg-hc-pebble relative flex items-center px-1">
                  <div
                    className="h-3 rounded-full bg-jade dark:bg-hc-jade"
                    style={{ width: `${row.progressPercent}%` }}
                  />
                </div>
              ) : null}

              {row.isSwitch ? (
                <div className="flex justify-end">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-jade dark:bg-hc-jade text-white font-semibold text-[0.9rem]">
                    <span>{row.valueText}</span>
                    <span className="w-4 h-4 rounded-full bg-white inline-block" />
                  </span>
                </div>
              ) : null}
            </div>
          );

          return (
            <div
              key={row.id}
              className={idx < rows.length - 1 ? 'border-b border-hairline dark:border-hc-ink' : ''}
            >
              {row.isTarget ? (
                <GuideHighlight badge={GUIDE_COPY.highlightBadge} active={isTarget} mode={mode}>
                  {inner}
                </GuideHighlight>
              ) : (
                <div className="px-4 py-3.5">{inner}</div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
