'use client';

import { JournalAlerts } from '#/features/journal-entry/components/JournalAlerts';
import { JournalEntryFormBody } from '#/features/journal-entry/components/JournalEntryFormBody';
import { JournalEntryHeader } from '#/features/journal-entry/components/JournalEntryHeader';
import { JournalEntryLoading } from '#/features/journal-entry/components/JournalEntryLoading';
import { useAvailableAccounts } from '#/features/journal-entry/hooks/useAvailableAccounts';
import { useJournalEntryDetail } from '#/features/journal-entry/hooks/useJournalEntryDetail';
import { useJournalEntryHydration } from '#/features/journal-entry/hooks/useJournalEntryHydration';
import { useJournalEntrySubmit } from '#/features/journal-entry/hooks/useJournalEntrySubmit';
import { useJournalForm } from '#/features/journal-entry/hooks/useJournalForm';
import { useSearchParams } from '@/lib/routerCompat';
import { Suspense } from 'react';

function JournalEntryContent() {
  const entryId = Number(useSearchParams().get('id') || 0);
  const isEdit = Boolean(entryId);
  const { accounts, isLoading: isAccLoading } = useAvailableAccounts();
  const form = useJournalForm();

  const { jData, isTxLoading, isEditLoading, displayedTxNumber, isLocked } = useJournalEntryDetail(
    isEdit,
    entryId,
    form.watch('journalType'),
    form.watch('entryDate'),
    form.setValue
  );

  useJournalEntryHydration(isEdit, jData, form);
  const { apiError, isSubmitting, onSubmit, onInvalid } = useJournalEntrySubmit({
    isEdit,
    entryId,
    displayedTxNumber,
    form,
  });

  if (isAccLoading || (isEdit && isEditLoading)) return <JournalEntryLoading />;

  return (
    <div className="space-y-6 max-w-7xl">
      <JournalEntryHeader isEdit={isEdit} displayedTxNumber={displayedTxNumber} />
      <JournalAlerts
        errors={form.formState.errors}
        apiError={apiError}
        isLocked={isLocked}
        txNumber={displayedTxNumber}
      />
      {!isLocked && (
        <JournalEntryFormBody
          accounts={accounts}
          displayedTxNumber={displayedTxNumber}
          isTxLoading={isTxLoading}
          isSubmitting={isSubmitting}
          isEdit={isEdit}
          form={form}
          onSubmit={onSubmit}
          onInvalid={onInvalid}
        />
      )}
    </div>
  );
}

export default function JournalEntryPage() {
  return (
    <Suspense fallback={<JournalEntryLoading compact />}>
      <JournalEntryContent />
    </Suspense>
  );
}
