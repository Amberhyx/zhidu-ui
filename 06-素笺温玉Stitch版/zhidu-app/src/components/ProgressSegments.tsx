import React from 'react';

export interface ProgressSegmentsProps {
  readonly total: number;
  readonly filled: number;
  readonly notice: string;
}

export const ProgressSegments: React.FC<Readonly<ProgressSegmentsProps>> = ({
  total,
  filled,
  notice,
}) => {
  return (
    <div className="px-5 flex flex-col items-center gap-2">
      <div className="w-full grid grid-cols-6 gap-2" aria-hidden="true">
        {Array.from({ length: total }).map((_, idx) => (
          <div
            key={idx}
            className={`h-2 rounded-full ${
              idx < filled
                ? 'bg-jade dark:bg-hc-jade'
                : 'bg-pebble dark:bg-hc-pebble border border-hairline dark:border-hc-ink'
            }`}
          />
        ))}
      </div>
      <p className="text-[0.9rem] text-stone dark:text-hc-stone text-center">{notice}</p>
    </div>
  );
};
