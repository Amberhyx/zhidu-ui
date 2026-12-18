import React from 'react';

export interface GreetingBlockProps {
  readonly dateLabel: string;
  readonly title: string;
  readonly subtitle: string;
}

export const GreetingBlock: React.FC<Readonly<GreetingBlockProps>> = ({
  dateLabel,
  title,
  subtitle,
}) => {
  return (
    <section className="px-5 pt-1 pb-2 flex flex-col gap-1">
      <p className="text-[0.9rem] font-medium text-stone dark:text-hc-stone tabular-nums">
        {dateLabel}
      </p>
      <h1 className="font-bold text-[1.45rem] leading-tight text-ink dark:text-hc-ink">
        {title}
      </h1>
      <p className="text-[0.95rem] leading-snug text-stone dark:text-hc-stone">{subtitle}</p>
    </section>
  );
};
