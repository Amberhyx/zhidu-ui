import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ConfirmModal } from '../components/ConfirmModal';
import { GuardNotice } from '../components/GuardNotice';
import { PillButton } from '../components/PillButton';
import { ProgressSegments } from '../components/ProgressSegments';
import { ReceiptCard } from '../components/ReceiptCard';
import { TactileButton } from '../components/TactileButton';
import { TopBar } from '../components/TopBar';
import { FRAUD_COPY } from '../data/mockData';
import { useZhiduApp } from '../hooks/AppContext';
import { useFraudPractice } from '../hooks/useFraudPractice';

export interface FraudPracticePageProps {
  readonly className?: string;
}

export const FraudPracticePage: React.FC<Readonly<FraudPracticePageProps>> = () => {
  const navigate = useNavigate();
  const { speech, toast, haptic } = useZhiduApp();
  const fraud = useFraudPractice();

  return (
    <AppShell showHomeFooter>
      <TopBar
        showBack
        backTo="/services"
        readAloudText={FRAUD_COPY.readPageText}
        rightActions={
          <PillButton
            label={FRAUD_COPY.exitButton}
            variant="pebble"
            onClick={() => {
              haptic.triggerHaptic();
              fraud.requestExit();
            }}
          />
        }
      />

      <div className="flex flex-col gap-4 pt-1">
        <div className="px-5 text-center font-bold text-[1.2rem] text-ink dark:text-hc-ink tabular-nums">
          {FRAUD_COPY.titlePrefix} {fraud.step} / {FRAUD_COPY.totalSegments}
        </div>

        <ProgressSegments
          total={FRAUD_COPY.totalSegments}
          filled={fraud.step}
          notice={FRAUD_COPY.demoNotice}
        />

        <h1 className="px-5 font-bold text-[1.45rem] leading-tight text-cinnabar dark:text-hc-cinnabar text-center">
          {FRAUD_COPY.headline}
        </h1>

        <ReceiptCard
          itemLabel={FRAUD_COPY.receiptItemLabel}
          itemName={FRAUD_COPY.receiptItemName}
          amountLabel={FRAUD_COPY.receiptAmountLabel}
          amountText={FRAUD_COPY.receiptAmount}
          demoTag={FRAUD_COPY.receiptDemoTag}
          payeeText={FRAUD_COPY.receiptPayeeLabel}
          payeeAction={FRAUD_COPY.receiptPayeeAction}
        />

        <GuardNotice message={FRAUD_COPY.guardMessage} />

        <div className="px-5 flex flex-col gap-3 pt-1">
          <TactileButton
            label="读给我听"
            icon="speaker"
            variant="outline"
            onClick={() => {
              haptic.triggerHaptic();
              speech.speak(FRAUD_COPY.readPageText, 'fraud-main');
            }}
          />
          <TactileButton
            label={FRAUD_COPY.primaryAction}
            icon="back"
            variant="primary"
            onClick={() => {
              haptic.triggerHaptic();
              toast.showToast(FRAUD_COPY.safeReturnToast);
              navigate('/services');
            }}
          />
          <TactileButton
            label={FRAUD_COPY.familyHelpAction}
            icon="family"
            variant="secondary"
            onClick={() => {
              haptic.triggerHaptic();
              toast.showToast(FRAUD_COPY.familyToast);
            }}
          />
          <button
            type="button"
            onClick={() => {
              haptic.triggerHaptic();
              fraud.advanceStep();
              toast.showToast('已为您切换下一步示例核对，不会产生任何扣款。');
            }}
            className="min-h-[3.25rem] font-semibold text-[1rem] text-stone dark:text-hc-stone"
          >
            {FRAUD_COPY.mistakeAction}
          </button>
        </div>
      </div>

      <ConfirmModal
        open={fraud.exitModalOpen}
        title={FRAUD_COPY.exitModalTitle}
        description={FRAUD_COPY.exitModalDesc}
        onConfirm={() => {
          haptic.triggerHaptic();
          navigate('/services');
        }}
        onCancel={() => {
          haptic.triggerHaptic();
          fraud.cancelExit();
        }}
      />
    </AppShell>
  );
};
