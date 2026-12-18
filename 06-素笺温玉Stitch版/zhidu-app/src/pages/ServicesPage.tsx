import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { SectionHeading } from '../components/SectionHeading';
import { ServiceCard } from '../components/ServiceCard';
import { ServiceFeatureCard } from '../components/ServiceFeatureCard';
import { ServiceListRow } from '../components/ServiceListRow';
import { TactileButton } from '../components/TactileButton';
import { TopBar } from '../components/TopBar';
import {
  DAILY_SERVICES,
  FEATURED_SERVICE,
  LEARN_SERVICES,
  SAFETY_SERVICES,
  SERVICES_COPY,
} from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';

export interface ServicesPageProps {
  readonly className?: string;
}

export const ServicesPage: React.FC<Readonly<ServicesPageProps>> = () => {
  const navigate = useNavigate();
  const { haptic } = useZhiduApp();

  return (
    <AppShell showBottomNav>
      <TopBar title={SERVICES_COPY.pageTitle} readAloudText={SERVICES_COPY.readText} />

      <div className="px-5 flex flex-col gap-5 pt-2">
        <section>
          <SectionHeading title={SERVICES_COPY.groupDaily} />
          <div className="flex flex-col gap-3">
            <ServiceFeatureCard item={FEATURED_SERVICE} />
            <div className="grid grid-cols-2 gap-3">
              {DAILY_SERVICES.map((item) => (
                <ServiceCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>

        <section>
          <SectionHeading title={SERVICES_COPY.groupSafety} />
          <div className="grid grid-cols-2 gap-3">
            {SAFETY_SERVICES.map((item) => (
              <ServiceCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading title={SERVICES_COPY.groupLearn} />
          <div className="rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink overflow-hidden">
            {LEARN_SERVICES.map((item, idx) => (
              <ServiceListRow
                key={item.id}
                item={item}
                isLast={idx === LEARN_SERVICES.length - 1}
              />
            ))}
          </div>
        </section>

        <TactileButton
          label={SERVICES_COPY.searchButton}
          icon="search"
          variant="secondary"
          onClick={() => {
            haptic.triggerHaptic();
            navigate('/search');
          }}
        />
      </div>
    </AppShell>
  );
};
