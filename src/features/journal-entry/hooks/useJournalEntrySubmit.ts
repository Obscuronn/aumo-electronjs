import { createEmptyLine } from '#/features/journal-entry/hooks/useJournalForm';
import { useAppRouter } from '@/lib/routerCompat';
import { parseFormattedNumber } from '@/lib/validations/journalEntry';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCreateJournalEntryMutation, useEditJournalEntryMutation } from '../journalEntryApi';

interface Params {
  isEdit: boolean;
  entryId: number;
  displayedTxNumber: string;
  form: any;
}

export function useJournalEntrySubmit({ isEdit, entryId, displayedTxNumber, form }: Params) {
  const router = useAppRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const [createJournal, { isLoading: isCreating }] = useCreateJournalEntryMutation();
  const [editJournal, { isLoading: isEditing }] = useEditJournalEntryMutation();

  const onSubmit = async (data: any) => {
    setApiError(null);
    const lines = form.watchedLines || [];

    const hasMissingAccount = lines.some(
      (l: any) =>
        (parseFormattedNumber(l?.debit || '') > 0 || parseFormattedNumber(l?.credit || '') > 0) &&
        Number(l?.accountId || 0) <= 0
    );
    if (hasMissingAccount) {
      return toast.error('Ada baris yang nominalnya terisi tapi Akun belum dipilih!');
    }
    if (form.totalDebit === 0 && form.totalCredit === 0) {
      return toast.error('Nominal debit dan kredit masih kosong.');
    }
    if (!form.isBalanced) {
      const diff = Math.abs(form.totalDebit - form.totalCredit).toLocaleString('id-ID');
      return toast.error(`Jurnal tidak balance! Selisih: Rp ${diff}`);
    }

    const payloadLines = data.lines
      .filter(
        (l: any) =>
          Number(l.accountId) > 0 &&
          (parseFormattedNumber(l.debit || '') > 0 || parseFormattedNumber(l.credit || '') > 0)
      )
      .map((l: any) => ({
        accountId: Number(l.accountId),
        lineDescription: l.lineDescription || '',
        debit: parseFormattedNumber(l.debit || ''),
        credit: parseFormattedNumber(l.credit || ''),
      }));

    try {
      if (isEdit) {
        const res: any = await editJournal({
          id: entryId,
          body: {
            entryDate: data.entryDate,
            journalType: data.journalType,
            transactionNumber: displayedTxNumber,
            lines: payloadLines,
          },
        }).unwrap();
        toast.success(`Updated ${res?.transactionNumber || displayedTxNumber}`);
        setTimeout(() => router.push('/reports/journals/general'), 800);
      } else {
        const res: any = await createJournal({
          journalType: data.journalType,
          entryDate: data.entryDate,
          lines: payloadLines,
        }).unwrap();
        toast.success(
          `Posted ${res?.transactionNumber || res?.data?.transactionNumber || displayedTxNumber}`
        );
        form.reset({
          journalType: 'General',
          entryDate: new Date().toISOString().split('T')[0],
          lines: [createEmptyLine(), createEmptyLine()],
        });
      }
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || 'Terjadi kesalahan server';
      setApiError(msg);
      toast.error(msg);
    }
  };

  return {
    apiError,
    isSubmitting: isCreating || isEditing,
    onSubmit,
    onInvalid: () => toast.error('Form tidak valid. Periksa kembali isian jurnal.'),
  };
}
