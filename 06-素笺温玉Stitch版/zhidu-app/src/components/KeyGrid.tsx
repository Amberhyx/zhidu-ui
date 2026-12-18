import React from 'react';
import { ApplianceKeyItem } from '../data/mockData';
import { IconGlyph } from './IconGlyph';

export interface KeyGridProps {
  readonly keys: readonly ApplianceKeyItem[];
  readonly selectedKeyId: string;
  readonly onSelectKey: (keyId: string) => void;
}

export const KeyGrid: React.FC<Readonly<KeyGridProps>> = ({
  keys,
  selectedKeyId,
  onSelectKey,
}) => {
  return (
    <div className="px-5 grid grid-cols-2 gap-3">
      {keys.map((item) => {
        const active = item.id === selectedKeyId;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectKey(item.id)}
            className={`min-h-[4rem] px-4 py-3 rounded-[1.25rem] font-bold text-[1rem] flex items-center justify-center gap-2 border break-words text-center ${
              active
                ? 'bg-jade dark:bg-hc-jade text-white border-jade-press dark:border-hc-ink shadow-tactile dark:shadow-tactile-hc'
                : 'bg-card dark:bg-hc-surface text-ink dark:text-hc-ink border-hairline dark:border-hc-ink'
            }`}
          >
            <IconGlyph name={item.icon} className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
