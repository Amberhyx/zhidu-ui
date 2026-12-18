import React from 'react';
import { AppliancePreset } from '../data/mockData';

export interface ApplianceChipsProps {
  readonly presets: readonly AppliancePreset[];
  readonly selectedId: string;
  readonly onSelect: (id: string) => void;
}

export const ApplianceChips: React.FC<Readonly<ApplianceChipsProps>> = ({
  presets,
  selectedId,
  onSelect,
}) => {
  return (
    <div className="px-5 flex gap-2.5 overflow-x-auto pb-1">
      {presets.map((preset) => {
        const active = preset.id === selectedId;
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(preset.id)}
            className={`min-h-[3.25rem] px-4 py-2 rounded-full font-semibold text-[0.95rem] whitespace-nowrap shrink-0 border ${
              active
                ? 'bg-jade dark:bg-hc-jade text-white border-jade-press dark:border-hc-ink'
                : 'bg-card dark:bg-hc-surface text-ink dark:text-hc-ink border-hairline dark:border-hc-ink'
            }`}
          >
            {preset.name}
          </button>
        );
      })}
    </div>
  );
};
