import React from 'react';
import { IconName } from '../data/mockData';

export interface IconGlyphProps {
  readonly name: IconName;
  readonly className?: string;
}

const PATHS: Record<IconName, React.ReactNode> = {
  leaf: (
    <path d="M12 3C7.5 6.5 5 11 5 15.5a7 7 0 0 0 14 0C19 11 16.5 6.5 12 3Zm0 0v14m0-6 4-3m-4 5-4-3" />
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" />
    </>
  ),
  type: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M7 10h2m2 0h2m2 0h2M8 14h8" />
    </>
  ),
  speaker: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  font: (
    <path d="M4 7V5h12v2M10 5v14m-3 0h6m4-8h4m-2-2v10" />
  ),
  back: (
    <path d="M15 6 9 12l6 6" />
  ),
  home: (
    <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-8Z" />
  ),
  chat: (
    <path d="M4 6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-4 3v-3a3 3 0 0 1-1-2V6Z" />
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </>
  ),
  hospital: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  taxi: (
    <>
      <path d="M5 13 7 7h10l2 6M4 13h16v5H4v-5Z" />
      <circle cx="7.5" cy="15.5" r="1" />
      <circle cx="16.5" cy="15.5" r="1" />
      <path d="M10 5h4" />
    </>
  ),
  pension: (
    <>
      <rect x="4" y="6" width="16" height="12" rx="2.5" />
      <path d="M4 10h16M8 14h4" />
    </>
  ),
  shield: (
    <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Zm-2.5 9 1.8 1.8L15 10" />
  ),
  phone: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M12 9v4m-2-2h4M11 18h2" />
    </>
  ),
  appliance: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M5 8h14" />
      <circle cx="12" cy="14" r="3.5" />
    </>
  ),
  guide: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2.5" />
      <path d="M9 12h6m-3-3v6" />
    </>
  ),
  book: (
    <path d="M4 6c3-1.5 6-1.5 8 0 2-1.5 5-1.5 8 0v12c-3-1.5-6-1.5-8 0-2-1.5-5-1.5-8 0V6Zm8 0v12" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m15.5 15.5 4.5 4.5" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="m8 5 11 7-11 7V5Z" />,
  hangup: (
    <path d="M4 14c2.5-4.5 13.5-4.5 16 0l-1.5 3-4-1v-2.5a7 7 0 0 0-5 0V16l-4 1L4 14Z" />
  ),
  wifi: (
    <path d="M4 9a12 12 0 0 1 16 0M7 12.5a7.5 7.5 0 0 1 10 0M10 16a3 3 0 0 1 4 0M12 19h.01" />
  ),
  volumeMute: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m16 9 5 6m0-6-5 6" />
    </>
  ),
  accessibility: (
    <>
      <circle cx="12" cy="5.5" r="1.5" />
      <path d="M5 9h14M12 9v5l-3 6m3-6 3 6" />
    </>
  ),
  refresh: (
    <path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" />
  ),
  camera: (
    <>
      <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
      <circle cx="12" cy="12.5" r="3" />
    </>
  ),
  family: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="16.5" cy="9.5" r="2.2" />
      <path d="M4 19a5 5 0 0 1 10 0M14 19a4 4 0 0 1 6 0" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  hand: (
    <path d="M9 11V6a1.5 1.5 0 0 1 3 0v5m0-3.5a1.5 1.5 0 0 1 3 0V12m0-2a1.5 1.5 0 0 1 3 0v4.5a5.5 5.5 0 0 1-11 0V11a1.5 1.5 0 0 1 2 0" />
  ),
  power: (
    <path d="M12 3v8M7 6.5a7 7 0 1 0 10 0" />
  ),
  water: (
    <path d="M12 3.5c3.5 4.5 5.5 7.5 5.5 10.5a5.5 5.5 0 1 1-11 0c0-3 2-6 5.5-10.5Z" />
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6" />
    </>
  ),
};

export const IconGlyph: React.FC<Readonly<IconGlyphProps>> = ({ name, className = 'w-6 h-6' }) => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
};
