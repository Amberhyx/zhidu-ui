import React from 'react';
import { PillButton } from './PillButton';

export interface QuickRepliesProps {
  readonly items: readonly { readonly id: string; readonly label: string }[];
  readonly onSelect: (id: string) => void;
}

export const QuickReplies: React.FC<Readonly<QuickRepliesProps>> = ({ items, onSelect }) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 px-5">
      {items.map((item, idx) => (
        <PillButton
          key={item.id}
          label={item.label}
          variant={idx < 2 ? 'jadeTint' : 'pebble'}
          onClick={() => onSelect(item.id)}
        />
      ))}
    </div>
  );
};
