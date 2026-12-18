import React from 'react';
import { CALL_COPY } from '../data/mockData';
import { TactileButton } from './TactileButton';

export interface CallControlsProps {
  readonly isPaused: boolean;
  readonly onTogglePause: () => void;
  readonly onEndCall: () => void;
}

export const CallControls: React.FC<Readonly<CallControlsProps>> = ({
  isPaused,
  onTogglePause,
  onEndCall,
}) => {
  return (
    <div className="px-5 pt-2 pb-5 grid grid-cols-2 gap-3">
      <TactileButton
        label={isPaused ? CALL_COPY.resumeLabel : CALL_COPY.pauseLabel}
        icon={isPaused ? 'play' : 'pause'}
        variant="secondary"
        onClick={onTogglePause}
      />
      <TactileButton
        label={CALL_COPY.endLabel}
        icon="hangup"
        variant="danger"
        onClick={onEndCall}
      />
    </div>
  );
};
