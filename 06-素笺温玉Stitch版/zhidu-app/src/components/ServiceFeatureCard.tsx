import React from 'react';
import { Link } from 'react-router-dom';
import { ServiceItem } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface ServiceFeatureCardProps {
  readonly item: ServiceItem;
}

export const ServiceFeatureCard: React.FC<Readonly<ServiceFeatureCardProps>> = ({ item }) => {
  const { haptic } = useZhiduApp();

  return (
    <Link
      to={item.to}
      onClick={() => haptic.triggerHaptic()}
      className="w-full min-h-[5.5rem] p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex items-center gap-4"
    >
      <div className="w-14 h-14 rounded-2xl bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade flex items-center justify-center shrink-0">
        <IconGlyph name={item.icon} className="w-7 h-7" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-[1.15rem] text-ink dark:text-hc-ink leading-snug break-words">
          {item.title}
        </div>
        {item.subtitle ? (
          <p className="text-[0.9rem] text-stone dark:text-hc-stone leading-snug pt-0.5 break-words">
            {item.subtitle}
          </p>
        ) : null}
      </div>
      <IconGlyph name="chevron" className="w-6 h-6 text-stone dark:text-hc-stone" />
    </Link>
  );
};
