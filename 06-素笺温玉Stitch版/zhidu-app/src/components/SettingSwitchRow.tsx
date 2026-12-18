import React from 'react';

export interface SettingSwitchRowProps {
  readonly label: string;
  readonly description: string;
  readonly checked: boolean;
  readonly onToggle: () => void;
  readonly isLast?: boolean;
}

export const SettingSwitchRow: React.FC<Readonly<SettingSwitchRowProps>> = ({
  label,
  description,
  checked,
  onToggle,
  isLast = false,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`w-full min-h-[4.5rem] px-4 py-3.5 flex items-center justify-between gap-3 text-left ${
        isLast ? '' : 'border-b border-hairline dark:border-hc-ink'
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="font-bold text-[1.05rem] text-ink dark:text-hc-ink break-words">
          {label}
        </div>
        <p className="text-[0.9rem] text-stone dark:text-hc-stone leading-snug pt-0.5 break-words">
          {description}
        </p>
      </div>

      <div className="inline-flex items-center gap-2.5 shrink-0">
        <span
          className={`font-bold text-[0.95rem] ${
            checked ? 'text-jade dark:text-hc-jade' : 'text-stone dark:text-hc-stone'
          }`}
        >
          {checked ? '开' : '关'}
        </span>
        <span
          aria-hidden="true"
          className={`w-14 h-8 rounded-full p-1 inline-flex items-center transition-colors ${
            checked ? 'bg-jade dark:bg-hc-jade justify-end' : 'bg-stone/50 dark:bg-hc-stone justify-start'
          }`}
        >
          <span className="w-6 h-6 rounded-full bg-white shadow-sm inline-block" />
        </span>
      </div>
    </button>
  );
};
