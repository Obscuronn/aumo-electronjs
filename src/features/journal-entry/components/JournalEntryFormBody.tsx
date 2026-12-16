import { JournalFormActions } from '#/features/journal-entry/components/JournalFormActions';
import { JournalLinesTable } from '#/features/journal-entry/components/JournalLinesTable';
import { TransactionInfoCard } from '#/features/journal-entry/components/TransactionInfoCard';
import { createEmptyLine, useJournalForm } from '#/features/journal-entry/hooks/useJournalForm';

type JournalFormReturn = ReturnType<typeof useJournalForm>;

interface Props {
  accounts: any[];
  displayedTxNumber: string;
  isTxLoading: boolean;
  isSubmitting: boolean;
  isEdit: boolean;
  form: JournalFormReturn;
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

  const mappedFields = form.fields.map((field) => ({
    ...field,
    accountId: typeof field.accountId === 'number' ? field.accountId : Number(field.accountId ?? 0),
    lineDescription: field.lineDescription ?? '',
    debit: field.debit ?? '',
    credit: field.credit ?? '',
  }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-6">
      <TransactionInfoCard
        displayedTxNumber={displayedTxNumber}
        isTxLoading={isTxLoading}
        setValue={form.setValue}
        watch={form.watch}
        errors={form.formState.errors}
      />
      <JournalLinesTable
        fields={mappedFields}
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
