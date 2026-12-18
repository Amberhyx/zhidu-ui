import React from 'react';
import { ApplianceChips } from '../components/ApplianceChips';
import { AppliancePanel } from '../components/AppliancePanel';
import { AppShell } from '../components/AppShell';
import { KeyGrid } from '../components/KeyGrid';
import { PillButton } from '../components/PillButton';
import { ReadAloudButton } from '../components/ReadAloudButton';
import { TopBar } from '../components/TopBar';
import { APPLIANCE_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { useAppliance } from '../hooks/useAppliance';

export interface AppliancePageProps {
  readonly className?: string;
}

export const AppliancePage: React.FC<Readonly<AppliancePageProps>> = () => {
  const { toast, haptic } = useZhiduApp();
  const appliance = useAppliance();
  const readText = `${appliance.selectedAppliance.name}。${appliance.selectedKey.headline}。${appliance.selectedKey.explanation}`;

  return (
    <AppShell showHomeFooter>
      <TopBar
        showBack
        title={APPLIANCE_COPY.title}
        readAloudText={readText}
        rightActions={
          <PillButton
            label={APPLIANCE_COPY.scanPill}
            icon="camera"
            variant="pebble"
            onClick={() => {
              haptic.triggerHaptic();
              toast.showToast(APPLIANCE_COPY.scanToast);
            }}
          />
        }
      />

      <div className="flex flex-col gap-4 pt-1">
        <ApplianceChips
          presets={appliance.presets}
          selectedId={appliance.selectedAppliance.id}
          onSelect={(id) => {
            haptic.triggerHaptic();
            appliance.selectAppliance(id);
          }}
        />

        <AppliancePanel
          appliance={appliance.selectedAppliance}
          selectedKeyId={appliance.selectedKey.id}
          onSelectKey={(keyId) => {
            haptic.triggerHaptic();
            appliance.selectKey(keyId);
          }}
          onReset={() => {
            haptic.triggerHaptic();
            appliance.resetPanel();
            toast.showToast('已复位到常用默认按键。');
          }}
        />

        <section className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-3">
          <h2 className="font-bold text-[1.15rem] text-jade dark:text-hc-jade leading-snug break-words">
            {appliance.selectedKey.headline}
          </h2>
          <p className="text-[1rem] text-ink dark:text-hc-ink leading-relaxed break-words">
            {appliance.selectedKey.explanation}
          </p>
          <div>
            <ReadAloudButton
              text={`${appliance.selectedKey.headline}。${appliance.selectedKey.explanation}`}
              speechId={`key-${appliance.selectedAppliance.id}-${appliance.selectedKey.id}`}
            />
          </div>
        </section>

        <KeyGrid
          keys={appliance.selectedAppliance.keys}
          selectedKeyId={appliance.selectedKey.id}
          onSelectKey={(keyId) => {
            haptic.triggerHaptic();
            appliance.selectKey(keyId);
          }}
        />

        <p className="px-5 text-[0.9rem] text-stone dark:text-hc-stone text-center">
          {APPLIANCE_COPY.disclaimer}
        </p>
      </div>
    </AppShell>
  );
};
