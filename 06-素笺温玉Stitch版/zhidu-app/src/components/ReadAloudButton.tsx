import React from 'react';
import { APP_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { PillButton } from './PillButton';

export interface ReadAloudButtonProps {
  readonly text: string;
  readonly speechId?: string;
  readonly variant?: 'jadeTint' | 'jade' | 'outline';
  readonly className?: string;
}

export const ReadAloudButton: React.FC<Readonly<ReadAloudButtonProps>> = ({
  text,
  speechId = 'page-read',
  variant = 'jadeTint',
  className = '',
}) => {
  const { speech, haptic } = useZhiduApp();
  const isSpeaking = speech.speakingId === speechId;

  return (
    <PillButton
      label={isSpeaking ? '停住朗读' : APP_COPY.readAloudLabel}
      icon="speaker"
      variant={isSpeaking ? 'jade' : variant}
      ariaLabel={isSpeaking ? '停止朗读当前内容' : '读给我听'}
      className={className}
      onClick={() => {
        haptic.triggerHaptic();
        speech.speak(text, speechId);
      }}
    />
  );
};
