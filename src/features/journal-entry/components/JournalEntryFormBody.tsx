import { JournalFormActions } from '#/features/journal-entry/components/JournalFormActions';
import { JournalLinesTable } from '#/features/journal-entry/components/JournalLinesTable';
import { TransactionInfoCard } from '#/features/journal-entry/components/TransactionInfoCard';
import { createEmptyLine } from '#/features/journal-entry/hooks/useJournalForm';

interface Props {
  accounts: any[];
  displayedTxNumber: string;
  isTxLoading: boolean;
  isSubmitting: boolean;
  isEdit: boolean;
  form: any;
  onSubmit: (data: any) => void;
  onInvalid: () => void;
}

export function JournalEntryFormBody({
  accounts,
  displayedTxNumber,
  isTxLoading,
  isSubmitting,
  isEdit,
  form,
  onSubmit,
  onInvalid,
}: Props) {
  const handleReset = () =>
    form.reset({
      journalType: 'General',
      entryDate: new Date().toISOString().split('T')[0],
      lines: [createEmptyLine(), createEmptyLine()],
    });

  return (
    <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-6">
      <TransactionInfoCard
        displayedTxNumber={displayedTxNumber}
        isTxLoading={isTxLoading}
        register={form.register}
        setValue={form.setValue}
        watch={form.watch}
        errors={form.formState.errors}
      />
      <JournalLinesTable
        fields={form.fields as any}
        availableAccounts={accounts}
        watchedLines={form.watchedLines}
        register={form.register}
        setValue={form.setValue}
        totalDebit={form.totalDebit}
        totalCredit={form.totalCredit}
        isBalanced={form.isBalanced}
        onAddLine={form.addLine}
        onRemoveLine={form.removeLine}
        onAmountChange={form.handleAmountChange}
      />
      <JournalFormActions isSubmitting={isSubmitting} isEdit={isEdit} onReset={handleReset} />
    </form>
  );
}
