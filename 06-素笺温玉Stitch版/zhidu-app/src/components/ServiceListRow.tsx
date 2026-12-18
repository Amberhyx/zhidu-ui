import React from 'react';
import { Link } from 'react-router-dom';
import { ServiceItem } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface ServiceListRowProps {
  readonly item: ServiceItem;
  readonly isLast?: boolean;
}

export const ServiceListRow: React.FC<Readonly<ServiceListRowProps>> = ({
  item,
  isLast = false,
}) => {
  const { haptic } = useZhiduApp();

  return (
    <Link
      to={item.to}
      onClick={() => haptic.triggerHaptic()}
      className={`min-h-[4rem] px-4 py-3.5 flex items-center gap-3.5 ${
        isLast ? '' : 'border-b border-hairline dark:border-hc-ink'
      }`}
    >
      <IconGlyph name={item.icon} className="w-6 h-6 text-jade dark:text-hc-jade" />
      <div className="flex-1 min-w-0">
        <span className="font-semibold text-[1rem] text-ink dark:text-hc-ink break-words">
          {item.title}
        </span>
      </div>
      <IconGlyph name="chevron" className="w-5 h-5 text-stone dark:text-hc-stone" />
    </Link>
  );
};
