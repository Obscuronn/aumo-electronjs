import { Loader2 } from 'lucide-react';

export function JournalEntryLoading({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="py-16 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
        <Loader2 className="animate-spin" size={16} /> Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-16 gap-3 text-muted-foreground">
      <Loader2 className="h-8 w-8 animate-spin" /> Loading...
    </div>
  );
}
