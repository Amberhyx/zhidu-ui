import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { CallControls } from '../components/CallControls';
import { ChatBubble } from '../components/ChatBubble';
import { PillButton } from '../components/PillButton';
import { QuickReplies } from '../components/QuickReplies';
import { ReadAloudButton } from '../components/ReadAloudButton';
import { VoiceStatus } from '../components/VoiceStatus';
import { CALL_COPY, QUICK_REPLIES } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { useCallSession } from '../hooks/useCallSession';

export interface CallPageProps {
  readonly className?: string;
}

export const CallPage: React.FC<Readonly<CallPageProps>> = () => {
  const navigate = useNavigate();
  const { preferences, speech, haptic } = useZhiduApp();
  const session = useCallSession((text, id) => {
    if (preferences.prefs.autoRead) {
      speech.speak(text, id, true);
    }
  });

  return (
    <AppShell>
      <header className="px-5 pt-3 pb-2 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h1 className="font-bold text-[1.35rem] text-ink dark:text-hc-ink">{CALL_COPY.title}</h1>
          <ReadAloudButton text={CALL_COPY.readPageText} variant="jade" />
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center justify-center min-h-[2.75rem] px-3.5 py-1.5 rounded-full bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade font-bold text-[1rem] tabular-nums">
            {session.formattedTime}
          </span>
          <PillButton
            label={CALL_COPY.toBackground}
            icon="guide"
            variant="pebble"
            onClick={() => {
              haptic.triggerHaptic();
              navigate('/guide');
            }}
          />
        </div>
      </header>

      <div className="flex-1 flex flex-col gap-4 pt-1">
        <VoiceStatus isPaused={session.isPaused} />

        <div className="flex-1 px-5 flex flex-col gap-3.5 overflow-y-auto">
          {session.messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
        </div>

        {session.isTypingMode ? (
          <form
            className="mx-5 p-3 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              haptic.triggerHaptic();
              session.sendTextMessage();
            }}
          >
            <label
              htmlFor="call-typing-input"
              className="text-[0.9rem] font-semibold text-stone dark:text-hc-stone"
            >
              {CALL_COPY.typingFallbackLabel}
            </label>
            <div className="flex gap-2">
              <input
                id="call-typing-input"
                type="text"
                value={session.typingInput}
                onChange={(e) => session.setTypingInput(e.target.value)}
                placeholder={CALL_COPY.typingPlaceholder}
                className="flex-1 min-w-0 min-h-[3.25rem] px-3.5 rounded-2xl bg-canvas dark:bg-hc-canvas border border-hairline dark:border-hc-ink text-[1rem] text-ink dark:text-hc-ink"
              />
              <button
                type="submit"
                className="min-h-[3.25rem] px-5 rounded-2xl bg-jade dark:bg-hc-jade text-white font-bold text-[1rem] shrink-0"
              >
                {CALL_COPY.typingSend}
              </button>
            </div>
          </form>
        ) : null}

        <QuickReplies
          items={QUICK_REPLIES}
          onSelect={(id) => {
            haptic.triggerHaptic();
            const res = session.handleQuickReply(id);
            if (res === 'navigate-guide') navigate('/guide');
          }}
        />

        <p className="px-5 text-[0.9rem] text-stone dark:text-hc-stone text-center">
          {CALL_COPY.helperNote}
        </p>

        <CallControls
          isPaused={session.isPaused}
          onTogglePause={() => {
            haptic.triggerHaptic();
            session.togglePause();
          }}
          onEndCall={() => {
            haptic.triggerHaptic();
            speech.stopSpeech();
            navigate('/');
          }}
        />
      </div>
    </AppShell>
  );
};
