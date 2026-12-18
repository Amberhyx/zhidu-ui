import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BOTTOM_NAV_ITEMS } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface BottomNavProps {
  readonly className?: string;
}

export const BottomNav: React.FC<Readonly<BottomNavProps>> = ({ className = '' }) => {
  const { pathname } = useLocation();
  const { haptic } = useZhiduApp();

  return (
    <nav
      aria-label="主功能切换"
      className={`sticky bottom-0 z-20 w-full min-h-[4.875rem] px-3 py-2 bg-card dark:bg-hc-canvas border-t border-hairline dark:border-hc-ink flex items-center justify-around gap-2 ${className}`}
    >
      {BOTTOM_NAV_ITEMS.map((item) => {
        const isActive = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => haptic.triggerHaptic()}
            aria-current={isActive ? 'page' : undefined}
            className={`flex-1 min-h-[3.5rem] py-1.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-1 text-[0.9rem] transition-colors ${
              isActive
                ? 'bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade font-bold'
                : 'text-stone dark:text-hc-stone font-medium'
            }`}
          >
            <IconGlyph name={item.icon} className="w-6 h-6" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
