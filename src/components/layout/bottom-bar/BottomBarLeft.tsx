import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertTriangle, CheckCircle2, Database } from 'lucide-react';

interface BottomBarLeftProps {
  isSynced?: boolean;
  contextLabel?: string;
  warningCount?: number;
  onWarningClick?: () => void;
}

export function BottomBarLeft({
  isSynced = true,
  contextLabel = 'Periode: Des 2026',
  warningCount = 0,
  onWarningClick,
}: BottomBarLeftProps) {
  return (
    <div className="flex items-center gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-accent cursor-default">
            <CheckCircle2
              className={`h-3.5 w-3.5 ${isSynced ? 'text-emerald-600' : 'text-amber-500'}`}
            />
            <span>{isSynced ? 'Tersimpan' : 'Menyimpan...'}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top">
          {isSynced ? 'Semua data tersinkronisasi' : 'Sedang menyinkronkan data'}
        </TooltipContent>
      </Tooltip>

      <Separator orientation="vertical" className="h-3.5" />

      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Database className="h-3.5 w-3.5" />
        <span>{contextLabel}</span>
      </div>

      {warningCount > 0 && (
        <>
          <Separator orientation="vertical" className="h-3.5" />
          <Button
            variant="ghost"
            size="sm"
            onClick={onWarningClick}
            className="h-5 px-1.5 text-xs text-amber-600 hover:text-amber-700 gap-1"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <Badge variant="secondary" className="h-4 px-1 text-[10px]">
              {warningCount}
            </Badge>
          </Button>
        </>
      )}
    </div>
  );
}
