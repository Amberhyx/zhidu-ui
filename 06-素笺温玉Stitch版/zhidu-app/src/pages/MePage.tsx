import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { BerryPassport } from '../components/BerryPassport';
import { ConfirmModal } from '../components/ConfirmModal';
import { FontSizeStepper } from '../components/FontSizeStepper';
import { NavRow } from '../components/NavRow';
import { PillButton } from '../components/PillButton';
import { SegmentedChoice } from '../components/SegmentedChoice';
import { SettingSwitchRow } from '../components/SettingSwitchRow';
import { TopBar } from '../components/TopBar';
import { ME_COPY, ORB_SIDE_OPTIONS, RATE_OPTIONS } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';

export interface MePageProps {
  readonly className?: string;
}

export const MePage: React.FC<Readonly<MePageProps>> = () => {
  const { preferences, speech, toast, haptic } = useZhiduApp();
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <AppShell showBottomNav>
      <TopBar
        title={ME_COPY.title}
        readAloudText={ME_COPY.readPageText}
        rightActions={
          <PillButton
            label={ME_COPY.resetDefault}
            variant="outline"
            onClick={() => {
              haptic.triggerHaptic();
              setResetOpen(true);
            }}
          />
        }
      />

      <div className="flex flex-col gap-4 pt-1">
        <BerryPassport
          title={ME_COPY.berriesTitle}
          countText={ME_COPY.berriesCount}
          actionLabel={ME_COPY.berriesAction}
          onInspect={() => {
            haptic.triggerHaptic();
            toast.showToast(ME_COPY.berriesDetailToast);
          }}
        />

        <FontSizeStepper
          size={preferences.prefs.size}
          onShrink={() => {
            haptic.triggerHaptic();
            preferences.shrinkFont();
          }}
          onEnlarge={() => {
            haptic.triggerHaptic();
            preferences.enlargeFont();
          }}
        />

        <section className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-5">
          <SegmentedChoice
            label={ME_COPY.rateLabel}
            options={RATE_OPTIONS}
            value={preferences.prefs.rate}
            onChange={(val) => {
              haptic.triggerHaptic();
              preferences.setRate(val);
            }}
            rightAction={
              <PillButton
                label={ME_COPY.sampleButton}
                icon="play"
                variant="jadeTint"
                onClick={() => {
                  haptic.triggerHaptic();
                  speech.speak(ME_COPY.sampleSpeechText, 'me-sample');
                }}
              />
            }
          />

          <SegmentedChoice
            label={ME_COPY.orbSideLabel}
            options={ORB_SIDE_OPTIONS}
            value={preferences.prefs.side}
            onChange={(val) => {
              haptic.triggerHaptic();
              preferences.setSide(val);
            }}
          />
        </section>

        <section className="mx-5 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink overflow-hidden">
          <SettingSwitchRow
            label={ME_COPY.switchLabels.contrast.title}
            description={ME_COPY.switchLabels.contrast.desc}
            checked={preferences.prefs.contrast}
            onToggle={() => {
              haptic.triggerHaptic();
              preferences.toggleSwitch('contrast');
            }}
          />
          <SettingSwitchRow
            label={ME_COPY.switchLabels.autoRead.title}
            description={ME_COPY.switchLabels.autoRead.desc}
            checked={preferences.prefs.autoRead}
            onToggle={() => {
              haptic.triggerHaptic();
              preferences.toggleSwitch('autoRead');
            }}
          />
          <SettingSwitchRow
            label={ME_COPY.switchLabels.haptic.title}
            description={ME_COPY.switchLabels.haptic.desc}
            checked={preferences.prefs.haptic}
            onToggle={() => {
              preferences.toggleSwitch('haptic');
            }}
          />
          <SettingSwitchRow
            label={ME_COPY.switchLabels.quiet.title}
            description={ME_COPY.switchLabels.quiet.desc}
            checked={preferences.prefs.quiet}
            isLast
            onToggle={() => {
              haptic.triggerHaptic();
              preferences.toggleSwitch('quiet');
            }}
          />
        </section>

        <section className="mx-5 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink overflow-hidden">
          {ME_COPY.subNavRows.map((row, idx) => (
            <NavRow
              key={row.label}
              label={row.label}
              to={row.to}
              icon={row.icon}
              isLast={idx === ME_COPY.subNavRows.length - 1}
            />
          ))}
        </section>
      </div>

      <ConfirmModal
        open={resetOpen}
        title={ME_COPY.resetModalTitle}
        description={ME_COPY.resetModalDesc}
        onConfirm={() => {
          haptic.triggerHaptic();
          preferences.resetAll();
          setResetOpen(false);
          toast.showToast(ME_COPY.resetDoneToast);
        }}
        onCancel={() => {
          haptic.triggerHaptic();
          setResetOpen(false);
        }}
      />
    </AppShell>
  );
};
