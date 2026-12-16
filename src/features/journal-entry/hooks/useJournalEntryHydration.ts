import { formatNumberWithDots } from '#/features/journal-entry/utils/helpers';
import { useEffect } from 'react';

export function useJournalEntryHydration(isEdit: boolean, jData: any, form: any) {
  const { setValue } = form;

  useEffect(() => {
    if (!isEdit || !jData) return;

    if (jData.journalType) setValue('journalType', jData.journalType);
    if (jData.entryDate) setValue('entryDate', jData.entryDate.split('T')[0]);

    if (Array.isArray(jData.lines) && jData.lines.length > 0) {
      setValue(
        'lines',
        jData.lines.map((l: any, i: number) => ({
          id: l.id?.toString() || `${Date.now()}-${i}`,
          accountId: Number(l.accountId || 0),
          lineDescription: l.lineDescription || '',
          debit: l.debit > 0 ? formatNumberWithDots(l.debit) : '',
          credit: l.credit > 0 ? formatNumberWithDots(l.credit) : '',
        }))
      );
    }
  }, [jData, isEdit, setValue]);
}
