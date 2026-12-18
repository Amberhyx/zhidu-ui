import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { OrbAvatar } from '../components/OrbAvatar';
import { PillButton } from '../components/PillButton';
import { StatusCheckItem } from '../components/StatusCheckItem';
import { TactileButton } from '../components/TactileButton';
import { TopBar } from '../components/TopBar';
import { PHONE_AID_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { usePhoneAid } from '../hooks/usePhoneAid';

export interface PhoneAidPageProps {
  readonly className?: string;
}

export const PhoneAidPage: React.FC<Readonly<PhoneAidPageProps>> = () => {
  const navigate = useNavigate();
  const { toast, haptic } = useZhiduApp();
  const phoneAid = usePhoneAid();

  return (
    <AppShell showHomeFooter>
      <TopBar
        showBack
        title={PHONE_AID_COPY.title}
        readAloudText={PHONE_AID_COPY.readPageText}
        rightActions={
          <PillButton
            label={PHONE_AID_COPY.recheckLabel}
            icon="refresh"
            variant="pebble"
            onClick={() => {
              haptic.triggerHaptic();
              phoneAid.recheck();
              toast.showToast('已完成本机状态重新检查。');
            }}
          />
        }
      />

      <div className="flex flex-col gap-4 pt-1">
        <div className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex items-center gap-3.5">
          <OrbAvatar size="sm" />
          <p className="text-[1rem] leading-snug text-ink dark:text-hc-ink break-words">
            {phoneAid.lastCheckedNote}
          </p>
        </div>

        {phoneAid.checks.map((item) => (
          <StatusCheckItem
            key={item.id}
            item={item}
            showReadAloud={item.id === 'volume'}
            onAction={(target) => {
              haptic.triggerHaptic();
              toast.showToast(target.targetHint);
            }}
          />
        ))}

        <div className="px-5 pt-1">
          <TactileButton
            label={PHONE_AID_COPY.safeDesktopLabel}
            icon="home"
            variant="primary"
            onClick={() => {
              haptic.triggerHaptic();
              toast.showToast('已模拟安全退回桌面，手机设置未被修改。');
              navigate('/');
            }}
          />
        </div>
      </div>
    </AppShell>
  );
};
