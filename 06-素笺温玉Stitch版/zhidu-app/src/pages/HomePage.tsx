import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { GreetingBlock } from '../components/GreetingBlock';
import { MascotStage } from '../components/MascotStage';
import { PillButton } from '../components/PillButton';
import { ShortcutPills } from '../components/ShortcutPills';
import { TactileButton } from '../components/TactileButton';
import { TopBar } from '../components/TopBar';
import { APP_COPY, FONT_SIZE_LABELS, HOME_SHORTCUTS } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';

export interface HomePageProps {
  readonly className?: string;
}

export const HomePage: React.FC<Readonly<HomePageProps>> = () => {
  const navigate = useNavigate();
  const { preferences, toast, haptic } = useZhiduApp();
  const isBigFont = preferences.prefs.size >= 24;

  return (
    <AppShell showBottomNav>
      <TopBar
        isHome
        readAloudText={APP_COPY.homeReadText}
        rightActions={
          <>
            <PillButton
              label="字号"
              icon="font"
              variant="pebble"
              ariaLabel="切换文字大小"
              onClick={() => {
                haptic.triggerHaptic();
                const next = preferences.cycleFont();
                toast.showToast(`已调到 ${FONT_SIZE_LABELS[next]}`);
              }}
            />
            <PillButton
              label="打字"
              icon="type"
              variant="pebble"
              ariaLabel="打字找一找"
              onClick={() => {
                haptic.triggerHaptic();
                navigate('/search');
              }}
            />
          </>
        }
      />

      <div className="flex-1 flex flex-col justify-between gap-3 pt-1">
        <GreetingBlock
          dateLabel={APP_COPY.dateLabel}
          title={APP_COPY.greetingTitle}
          subtitle={APP_COPY.greetingSubtitle}
        />

        <MascotStage compact={isBigFont} />

        <section className="px-5 flex flex-col items-center gap-2">
          <TactileButton
            label={APP_COPY.primaryTalkLabel}
            icon="mic"
            variant="primary"
            onClick={() => {
              haptic.triggerHaptic();
              navigate('/call');
            }}
          />
          <p className="text-[0.9rem] text-stone dark:text-hc-stone text-center">
            {APP_COPY.primaryTalkCaption}
          </p>
        </section>

        <ShortcutPills items={HOME_SHORTCUTS} />
      </div>
    </AppShell>
  );
};
