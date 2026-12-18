import React from 'react';
import { APP_COPY } from '../data/mockData';

export interface MascotStageProps {
  readonly imageSrc?: string;
  readonly alt?: string;
  readonly compact?: boolean;
}

export const MascotStage: React.FC<Readonly<MascotStageProps>> = ({
  imageSrc = '/dubo/dubo-full.webp',
  alt = APP_COPY.duboAlt,
  compact = false,
}) => {
  return (
    <div className="px-5">
      <div className="w-full rounded-[1.5rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink p-3 flex items-center justify-center">
        <img
          src={imageSrc}
          alt={alt}
          className={`w-auto object-contain rounded-2xl select-none ${
            compact ? 'h-32' : 'h-40 sm:h-44'
          }`}
        />
      </div>
    </div>
  );
};
