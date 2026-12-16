'use client';

import { Calendar as CalendarIcon } from 'lucide-react';
import { useState } from 'react';

import { formatEntryDate, parseEntryDate } from '#/features/journal-entry/utils/entryDate';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface EntryDatePickerProps {
  value?: string;
  onChange: (value: string) => void;
}

export function EntryDatePicker({ value, onChange }: EntryDatePickerProps) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseEntryDate(value);

  const handleSelect = (date?: Date) => {
    onChange(formatEntryDate(date));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            'h-9 w-full justify-start text-left font-normal text-sm',
            !selectedDate && 'text-muted-foreground'
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
          {selectedDate ? formatEntryDate(selectedDate) : 'Pilih tanggal'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={selectedDate} onSelect={handleSelect} />
      </PopoverContent>
    </Popover>
  );
}
