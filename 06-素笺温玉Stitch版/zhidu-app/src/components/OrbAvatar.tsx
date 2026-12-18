import React from 'react';
import { APP_COPY } from '../data/mockData';

export interface OrbAvatarProps {
  readonly size?: 'sm' | 'md' | 'lg';
  readonly active?: boolean;
  readonly className?: string;
}

export const OrbAvatar: React.FC<Readonly<OrbAvatarProps>> = ({
  size = 'md',
  active = true,
  className = '',
}) => {
  const sizeClass =
    size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';

  return (
    <div className={`relative inline-flex shrink-0 ${sizeClass} ${className}`}>
      <img
        src="/dubo/dubo-orb.png"
        alt={APP_COPY.duboOrbAlt}
        className="w-full h-full rounded-full object-cover border-2 border-jade/40 dark:border-hc-jade bg-card"
      />
      {active ? (
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-jade dark:bg-hc-jade border-2 border-card dark:border-hc-canvas"
        />
      ) : null}
    </div>
  );
};
