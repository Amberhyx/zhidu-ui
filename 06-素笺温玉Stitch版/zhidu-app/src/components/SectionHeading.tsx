import React from 'react';

export interface SectionHeadingProps {
  readonly title: string;
}

export const SectionHeading: React.FC<Readonly<SectionHeadingProps>> = ({ title }) => {
  return (
    <h2 className="font-bold text-[1.05rem] text-stone dark:text-hc-stone tracking-wide pb-2">
      {title}
    </h2>
  );
};
