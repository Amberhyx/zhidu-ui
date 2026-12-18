import React from 'react';
import { Link } from 'react-router-dom';
import { ServiceItem } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface ServiceCardProps {
  readonly item: ServiceItem;
}

export const ServiceCard: React.FC<Readonly<ServiceCardProps>> = ({ item }) => {
  const { haptic } = useZhiduApp();

  return (
    <Link
      to={item.to}
      onClick={() => haptic.triggerHaptic()}
      className="min-h-[7.25rem] p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col justify-between gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="w-12 h-12 rounded-2xl bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade flex items-center justify-center shrink-0">
          <IconGlyph name={item.icon} className="w-6 h-6" />
        </div>
        {item.badge ? (
          <span className="px-2.5 py-1 rounded-full bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade font-semibold text-[0.9rem] whitespace-nowrap">
            {item.badge}
          </span>
        ) : null}
      </div>
      <div>
        <div className="font-bold text-[1.1rem] text-ink dark:text-hc-ink leading-snug break-words">
          {item.title}
        </div>
        {item.subtitle ? (
          <p className="text-[0.9rem] text-stone dark:text-hc-stone leading-snug pt-1 break-words">
            {item.subtitle}
          </p>
        ) : null}
      </div>
    </Link>
  );
};
