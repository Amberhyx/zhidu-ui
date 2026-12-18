import React from 'react';
import { IconName } from '../data/mockData';
import { IconGlyph } from './IconGlyph';

export interface PillButtonProps {
  readonly label: string;
  readonly icon?: IconName;
  readonly variant?: 'pebble' | 'jadeTint' | 'jade' | 'outline';
  readonly onClick?: () => void;
  readonly ariaLabel?: string;
  readonly className?: string;
}

export const PillButton: React.FC<Readonly<PillButtonProps>> = ({
  label,
  icon,
  variant = 'pebble',
  onClick,
  ariaLabel,
  className = '',
}) => {
  const variantStyles =
    variant === 'jade'
      ? 'bg-jade text-white dark:bg-hc-jade border border-jade-press dark:border-hc-ink'
      : variant === 'jadeTint'
        ? 'bg-jade-tint text-jade dark:bg-hc-jade-tint dark:text-hc-jade border border-hairline dark:border-hc-jade'
        : variant === 'outline'
          ? 'bg-card text-ink dark:bg-hc-canvas dark:text-hc-ink border border-hairline dark:border-hc-ink'
          : 'bg-pebble text-ink dark:bg-hc-pebble dark:text-hc-ink border border-hairline dark:border-hc-ink';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[3.25rem] px-3.5 py-2 rounded-full font-semibold text-[0.9rem] leading-tight whitespace-nowrap transition-transform active:translate-y-px ${variantStyles} ${className}`}
    >
      {icon ? <IconGlyph name={icon} className="w-5 h-5" /> : null}
      <span>{label}</span>
    </button>
  );
};
