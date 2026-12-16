import { format, isValid, parse } from 'date-fns';

export function parseEntryDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = parse(value, 'yyyy-MM-dd', new Date());
  return isValid(parsed) ? parsed : undefined;
}

export function formatEntryDate(date?: Date): string {
  return date ? format(date, 'yyyy-MM-dd') : '';
}
