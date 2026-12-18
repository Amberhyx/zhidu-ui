import React from 'react';
import { Link } from 'react-router-dom';
import { ShortcutItem } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface ShortcutPillsProps {
  readonly items: readonly ShortcutItem[];
}

export const ShortcutPills: React.FC<Readonly<ShortcutPillsProps>> = ({ items }) => {
  const { haptic } = useZhiduApp();

  return (
    <div className="grid grid-cols-2 gap-3 px-5">
      {items.map((item) => (
        <Link
          key={item.label}
          to={item.to}
          onClick={() => haptic.triggerHaptic()}
          className="min-h-[3.25rem] px-3.5 py-2.5 rounded-full bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex items-center justify-center gap-2 font-semibold text-[0.95rem] text-ink dark:text-hc-ink text-center break-words"
        >
          <IconGlyph name={item.icon} className="w-5 h-5 text-jade dark:text-hc-jade" />
          <span>{item.label}</span>
        </Link>
      ))}
    </div>
  );
};
