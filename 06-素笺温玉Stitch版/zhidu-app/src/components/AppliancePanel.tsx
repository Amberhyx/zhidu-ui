import React from 'react';
import { APPLIANCE_COPY, AppliancePreset } from '../data/mockData';
import { PillButton } from './PillButton';

export interface AppliancePanelProps {
  readonly appliance: AppliancePreset;
  readonly selectedKeyId: string;
  readonly onSelectKey: (keyId: string) => void;
  readonly onReset: () => void;
}

export const AppliancePanel: React.FC<Readonly<AppliancePanelProps>> = ({
  appliance,
  selectedKeyId,
  onSelectKey,
  onReset,
}) => {
  return (
    <div className="mx-5 p-4 rounded-[1.5rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-3">
      <div className="p-4 rounded-2xl bg-pebble/60 dark:bg-hc-pebble border border-hairline dark:border-hc-ink flex flex-col gap-3">
        <div className="px-4 py-2.5 rounded-xl bg-ink text-white dark:bg-hc-ink font-semibold text-[0.95rem] tabular-nums flex items-center justify-between gap-2 flex-wrap">
          <span>{appliance.name}</span>
          <span>{appliance.screenDisplay}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {appliance.keys.map((item) => {
            const active = item.id === selectedKeyId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectKey(item.id)}
                className={`min-h-[3.25rem] px-3.5 py-2 rounded-full font-semibold text-[0.9rem] transition-transform ${
                  active
                    ? 'bg-jade dark:bg-hc-jade text-white ring-4 ring-jade/30 dark:ring-hc-jade/40'
                    : 'bg-card dark:bg-hc-canvas text-ink dark:text-hc-ink border border-hairline dark:border-hc-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <PillButton
          label={APPLIANCE_COPY.resetButton}
          icon="refresh"
          variant="pebble"
          onClick={onReset}
        />
      </div>
    </div>
  );
};
