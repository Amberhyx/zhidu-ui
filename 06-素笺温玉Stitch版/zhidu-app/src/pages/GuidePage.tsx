import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { GuideSheet } from '../components/GuideSheet';
import { MockSettingsPage } from '../components/MockSettingsPage';
import { TopBar } from '../components/TopBar';
import { GUIDE_COPY, MOCK_SYSTEM_SETTINGS_ROWS } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { useGuideOverlay } from '../hooks/useGuideOverlay';

export interface GuidePageProps {
  readonly className?: string;
}

export const GuidePage: React.FC<Readonly<GuidePageProps>> = () => {
  const navigate = useNavigate();
  const { preferences, speech, toast, haptic } = useZhiduApp();
  const guide = useGuideOverlay();

  return (
    <AppShell>
      <TopBar
        showBack
        backTo="/"
        backLabel={GUIDE_COPY.backAppLabel}
        readAloudText={GUIDE_COPY.readPageText}
      />

      <div className="w-full py-2.5 px-5 bg-pebble dark:bg-hc-pebble border-y border-hairline dark:border-hc-ink text-center font-semibold text-[0.95rem] text-ink dark:text-hc-ink">
        {GUIDE_COPY.watchingBar}
      </div>

      <div className="flex-1 flex flex-col pt-4 gap-3">
        <MockSettingsPage
          title={GUIDE_COPY.mockPageTitle}
          rows={MOCK_SYSTEM_SETTINGS_ROWS}
          mode={guide.mode}
          isPaused={guide.isPaused}
          onTapTarget={() => {
            haptic.triggerHaptic();
            toast.showToast('这是系统声音里的“媒体音量”，滑块由您自己拖动。');
          }}
        />

        <GuideSheet
          mode={guide.mode}
          isPaused={guide.isPaused}
          orbSide={preferences.prefs.side}
          onChangeMode={(mode) => {
            haptic.triggerHaptic();
            guide.setMode(mode);
            if (mode === 'read') {
              speech.speak(GUIDE_COPY.sheetBodyByMode.read, 'guide-read');
            }
          }}
          onTogglePause={() => {
            haptic.triggerHaptic();
            guide.togglePause();
          }}
          onEnd={() => {
            haptic.triggerHaptic();
            speech.stopSpeech();
            navigate('/');
          }}
        />
      </div>
    </AppShell>
  );
};
