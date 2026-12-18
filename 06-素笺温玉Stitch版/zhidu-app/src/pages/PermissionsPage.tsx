import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { IconGlyph } from '../components/IconGlyph';
import { OrbAvatar } from '../components/OrbAvatar';
import { PillButton } from '../components/PillButton';
import { TactileButton } from '../components/TactileButton';
import { TopBar } from '../components/TopBar';
import { PERMISSIONS_COPY, PERMISSION_CARDS } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';

export interface PermissionsPageProps {
  readonly className?: string;
}

export const PermissionsPage: React.FC<Readonly<PermissionsPageProps>> = () => {
  const navigate = useNavigate();
  const { toast, haptic } = useZhiduApp();

  return (
    <AppShell showHomeFooter>
      <TopBar
        showBack
        title={PERMISSIONS_COPY.title}
        readAloudText={PERMISSIONS_COPY.readPageText}
      />

      <div className="flex flex-col gap-4 pt-1">
        <div className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex items-center gap-3.5">
          <OrbAvatar size="sm" />
          <p className="font-semibold text-[1rem] leading-snug text-ink dark:text-hc-ink break-words">
            {PERMISSIONS_COPY.intro}
          </p>
        </div>

        {PERMISSION_CARDS.map((card) => (
          <section
            key={card.id}
            className="mx-5 p-4 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-jade-tint dark:bg-hc-jade-tint text-jade dark:text-hc-jade flex items-center justify-center shrink-0">
                <IconGlyph name={card.icon} className="w-6 h-6" />
              </div>
              <h2 className="font-bold text-[1.15rem] text-ink dark:text-hc-ink">{card.title}</h2>
            </div>

            <div className="flex flex-col gap-1.5 text-[0.95rem] leading-relaxed">
              <p className="text-ink dark:text-hc-ink">
                <span className="font-semibold text-jade dark:text-hc-jade">为什么要开：</span>
                {card.whyOpen}
              </p>
              <p className="text-ink dark:text-hc-ink">
                <span className="font-semibold text-jade dark:text-hc-jade">开了能做什么：</span>
                {card.whatCanDo}
              </p>
              <p className="text-stone dark:text-hc-stone">
                <span className="font-semibold">不开也能用：</span>
                {card.fallback}
              </p>
            </div>

            <div className="flex justify-end">
              <PillButton
                label={card.buttonLabel}
                variant="pebble"
                onClick={() => {
                  haptic.triggerHaptic();
                  toast.showToast(card.feedbackToast);
                }}
              />
            </div>
          </section>
        ))}

        <div className="px-5 flex flex-col gap-3 pt-1">
          <TactileButton
            label={PERMISSIONS_COPY.confirmPrimary}
            variant="primary"
            onClick={() => {
              haptic.triggerHaptic();
              navigate('/');
            }}
          />
          <TactileButton
            label={PERMISSIONS_COPY.skipSecondary}
            variant="outline"
            onClick={() => {
              haptic.triggerHaptic();
              toast.showToast('未开启额外权限，基础功能仍可直接用。');
              navigate('/');
            }}
          />
        </div>
      </div>
    </AppShell>
  );
};
