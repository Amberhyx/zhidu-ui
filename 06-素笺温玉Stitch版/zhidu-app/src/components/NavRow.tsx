import React from 'react';
import { Link } from 'react-router-dom';
import { IconName } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface NavRowProps {
  readonly label: string;
  readonly to: string;
  readonly icon: IconName;
  readonly isLast?: boolean;
}

export const NavRow: React.FC<Readonly<NavRowProps>> = ({
  label,
  to,
  icon,
  isLast = false,
}) => {
  const { haptic } = useZhiduApp();

  return (
    <Link
      to={to}
      onClick={() => haptic.triggerHaptic()}
      className={`min-h-[4rem] px-4 py-3.5 flex items-center gap-3.5 ${
        isLast ? '' : 'border-b border-hairline dark:border-hc-ink'
      }`}
    >
      <IconGlyph name={icon} className="w-6 h-6 text-jade dark:text-hc-jade" />
      <span className="flex-1 font-semibold text-[1.05rem] text-ink dark:text-hc-ink break-words">
        {label}
      </span>
      <IconGlyph name="chevron" className="w-5 h-5 text-stone dark:text-hc-stone" />
    </Link>
  );
};
