import React from 'react';
import { IconName } from '../data/mockData';
import { IconGlyph } from './IconGlyph';

export interface TactileButtonProps {
  readonly label: string;
  readonly icon?: IconName;
  readonly variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  readonly onClick?: () => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export const TactileButton: React.FC<Readonly<TactileButtonProps>> = ({
  label,
  icon,
  variant = 'primary',
  onClick,
  disabled = false,
  className = '',
}) => {
  const variantClasses =
    variant === 'primary'
      ? 'bg-jade text-white dark:bg-hc-jade shadow-tactile dark:shadow-tactile-hc active:translate-y-[2px] active:shadow-none'
      : variant === 'danger'
        ? 'bg-cinnabar text-white dark:bg-hc-cinnabar shadow-tactile-cinnabar active:translate-y-[2px] active:shadow-none'
        : variant === 'outline'
          ? 'bg-card text-ink dark:bg-hc-canvas dark:text-hc-ink border-2 border-hairline dark:border-hc-ink active:translate-y-px'
          : 'bg-pebble text-ink dark:bg-hc-pebble dark:text-hc-ink border border-hairline dark:border-hc-ink active:translate-y-px';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full inline-flex items-center justify-center gap-2.5 min-h-[4rem] px-5 py-3.5 rounded-[1.375rem] font-bold text-[1.05rem] leading-snug break-words transition-transform disabled:opacity-50 ${variantClasses} ${className}`}
    >
      {icon ? <IconGlyph name={icon} className="w-6 h-6" /> : null}
      <span>{label}</span>
    </button>
  );
};
