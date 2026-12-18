import React from 'react';

export interface SegmentedChoiceOption<T extends string | number> {
  readonly value: T;
  readonly label: string;
}

export interface SegmentedChoiceProps<T extends string | number> {
  readonly label: string;
  readonly options: readonly SegmentedChoiceOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly rightAction?: React.ReactNode;
}

export function SegmentedChoice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  rightAction,
}: Readonly<SegmentedChoiceProps<T>>): React.ReactElement {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-bold text-[1.05rem] text-ink dark:text-hc-ink">{label}</span>
        {rightAction}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={`flex-1 min-w-[5.5rem] min-h-[3.25rem] px-3 py-2 rounded-2xl font-semibold text-[0.95rem] border ${
                active
                  ? 'bg-jade dark:bg-hc-jade text-white border-jade-press dark:border-hc-ink'
                  : 'bg-pebble dark:bg-hc-pebble text-ink dark:text-hc-ink border-hairline dark:border-hc-ink'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
