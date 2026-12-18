import React from 'react';
import { Link } from 'react-router-dom';
import { APP_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { BottomNav } from './BottomNav';
import { IconGlyph } from './IconGlyph';
import { Toast } from './Toast';

export interface AppShellProps {
  readonly children: React.ReactNode;
  readonly showBottomNav?: boolean;
  readonly showHomeFooter?: boolean;
}

export const AppShell: React.FC<Readonly<AppShellProps>> = ({
  children,
  showBottomNav = false,
  showHomeFooter = false,
}) => {
  const { toast, haptic } = useZhiduApp();

  return (
    <div className="min-h-[100dvh] w-full bg-pebble/60 dark:bg-hc-pebble flex justify-center">
      <div className="relative w-full max-w-[430px] min-h-[100dvh] bg-canvas dark:bg-hc-canvas text-ink dark:text-hc-ink flex flex-col shadow-sm">
        <main className="flex-1 flex flex-col pb-4">{children}</main>

        {showHomeFooter ? (
          <div className="px-5 pb-6 pt-2 flex justify-center">
            <Link
              to="/"
              onClick={() => haptic.triggerHaptic()}
              className="inline-flex items-center justify-center gap-2 min-h-[3.25rem] px-5 py-2.5 rounded-full text-jade dark:text-hc-jade font-semibold text-[0.95rem] underline underline-offset-4"
            >
              <IconGlyph name="home" className="w-5 h-5" />
              <span>{APP_COPY.backHomeLabel}</span>
            </Link>
          </div>
        ) : null}

        {showBottomNav ? <BottomNav /> : null}
        <Toast message={toast.message} onDismiss={toast.clearToast} />
      </div>
    </div>
  );
};
