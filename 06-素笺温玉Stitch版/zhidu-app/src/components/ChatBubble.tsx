import React from 'react';
import { CALL_COPY, ChatMessage } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { IconGlyph } from './IconGlyph';

export interface ChatBubbleProps {
  readonly message: ChatMessage;
}

export const ChatBubble: React.FC<Readonly<ChatBubbleProps>> = ({ message }) => {
  const { speech, haptic } = useZhiduApp();
  const isUser = message.sender === 'user';
  const isSpeaking = speech.speakingId === message.id;

  return (
    <div className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {isUser ? (
        <button
          type="button"
          onClick={() => {
            haptic.triggerHaptic();
            speech.speak(message.text, message.id);
          }}
          aria-label={`朗读这句：${message.text}`}
          className={`min-h-[3.25rem] min-w-[3.25rem] px-2.5 py-2 rounded-2xl border flex flex-col items-center justify-center gap-0.5 text-[0.9rem] shrink-0 ${
            isSpeaking
              ? 'bg-jade text-white dark:bg-hc-jade border-jade-press'
              : 'bg-pebble dark:bg-hc-pebble border-hairline dark:border-hc-ink text-stone dark:text-hc-stone'
          }`}
        >
          <IconGlyph name="speaker" className="w-4 h-4" />
          <span>{CALL_COPY.readMessageLabel}</span>
        </button>
      ) : null}

      <div
        className={`max-w-[76%] px-4 py-3.5 rounded-[1.25rem] text-[1.05rem] leading-relaxed break-words ${
          isUser
            ? 'bg-jade text-white dark:bg-hc-jade rounded-br-sm'
            : 'bg-card text-ink dark:bg-hc-surface dark:text-hc-ink border border-hairline dark:border-hc-ink rounded-bl-sm'
        }`}
      >
        {message.text}
      </div>

      {!isUser ? (
        <button
          type="button"
          onClick={() => {
            haptic.triggerHaptic();
            speech.speak(message.text, message.id);
          }}
          aria-label={`朗读渡伯的话：${message.text}`}
          className={`min-h-[3.25rem] min-w-[3.25rem] px-2.5 py-2 rounded-2xl border flex flex-col items-center justify-center gap-0.5 text-[0.9rem] shrink-0 ${
            isSpeaking
              ? 'bg-jade text-white dark:bg-hc-jade border-jade-press'
              : 'bg-pebble dark:bg-hc-pebble border-hairline dark:border-hc-ink text-jade dark:text-hc-jade'
          }`}
        >
          <IconGlyph name="speaker" className="w-4 h-4" />
          <span>{CALL_COPY.readMessageLabel}</span>
        </button>
      ) : null}
    </div>
  );
};
