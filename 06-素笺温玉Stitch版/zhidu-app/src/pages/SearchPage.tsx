import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ServiceListRow } from '../components/ServiceListRow';
import { TactileButton } from '../components/TactileButton';
import { TopBar } from '../components/TopBar';
import { ALL_SEARCHABLE_SERVICES, SEARCH_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';

export interface SearchPageProps {
  readonly className?: string;
}

export const SearchPage: React.FC<Readonly<SearchPageProps>> = () => {
  const navigate = useNavigate();
  const { haptic } = useZhiduApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return ALL_SEARCHABLE_SERVICES;
    return ALL_SEARCHABLE_SERVICES.filter(
      (item) =>
        item.title.includes(trimmed) ||
        (item.subtitle?.includes(trimmed) ?? false) ||
        item.keywords.includes(trimmed),
    );
  }, [query]);

  return (
    <AppShell showHomeFooter>
      <TopBar
        showBack
        title={SEARCH_COPY.title}
        readAloudText={SEARCH_COPY.readPageText}
      />

      <div className="px-5 flex flex-col gap-4 pt-1">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="zhidu-search-input"
            className="font-semibold text-[0.95rem] text-stone dark:text-hc-stone"
          >
            打字搜索功能
          </label>
          <input
            id="zhidu-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={SEARCH_COPY.placeholder}
            className="w-full min-h-[3.75rem] px-4 py-3 rounded-[1.25rem] bg-card dark:bg-hc-surface border-2 border-hairline dark:border-hc-ink text-[1.05rem] text-ink dark:text-hc-ink"
          />
        </div>

        {filtered.length > 0 ? (
          <div className="rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink overflow-hidden">
            {filtered.map((item, idx) => (
              <ServiceListRow
                key={item.id}
                item={item}
                isLast={idx === filtered.length - 1}
              />
            ))}
          </div>
        ) : (
          <div className="p-5 rounded-[1.35rem] bg-card dark:bg-hc-surface border border-hairline dark:border-hc-ink flex flex-col gap-4">
            <p className="text-[1rem] text-stone dark:text-hc-stone leading-relaxed">
              {SEARCH_COPY.emptyHint}
            </p>
            <TactileButton
              label={SEARCH_COPY.askDuboLabel}
              icon="mic"
              variant="primary"
              onClick={() => {
                haptic.triggerHaptic();
                navigate('/call');
              }}
            />
          </div>
        )}
      </div>
    </AppShell>
  );
};
