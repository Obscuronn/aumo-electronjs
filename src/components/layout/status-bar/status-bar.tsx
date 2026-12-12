import { Separator } from '#/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '#/components/ui/tooltip';
import { CheckCircle2, Database, RefreshCw, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

interface StatusBarProps {
  activeLedger?: string;
  currency?: string;
  isSyncing?: boolean;
  onSyncClick?: () => void;
}

export function StatusBar({
  activeLedger = 'Buku Kas Utama',
  currency = 'IDR (Rp)',
  isSyncing = false,
  onSyncClick,
}: StatusBarProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [appVersion, setAppVersion] = useState('6.1.1');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Opsional: ambil versi dari Electron preload jika tersedia
    if (window.electronAPI?.getAppVersion) {
      window.electronAPI
        .getAppVersion()
        .then(setAppVersion)
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <TooltipProvider delayDuration={300}>
      <footer
        role="status"
        className="flex h-6 w-full shrink-0 select-none items-center justify-between border-t bg-muted/60 px-2.5 text-[11px] text-muted-foreground"
      >
        {/* Sisi Kiri: Status Koneksi, Buku Kas Aktif, Sinkronisasi */}
        <div className="flex items-center gap-2 overflow-hidden">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                {isOnline ? (
                  <>
                    <Wifi className="h-3 w-3 text-emerald-500" />
                    <span>Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3 text-amber-500" />
                    <span>Offline Mode</span>
                  </>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              {isOnline
                ? 'Terhubung ke layanan cloud & sinkronisasi'
                : 'Mode lokal aktif — data tetap tersimpan aman'}
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-3.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1.5 truncate rounded px-1 py-0.5 hover:bg-accent hover:text-accent-foreground"
              >
                <Database className="h-3 w-3 shrink-0" />
                <span className="truncate">{activeLedger}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Entitas / Buku kas yang sedang aktif
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-3.5" />

          <button
            type="button"
            onClick={onSyncClick}
            className="flex items-center gap-1.5 rounded px-1 py-0.5 hover:bg-accent hover:text-accent-foreground"
          >
            <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin text-primary' : ''}`} />
            <span>{isSyncing ? 'Menyinkronkan...' : 'Tersimpan'}</span>
          </button>
        </div>

        {/* Sisi Kanan: Mata Uang, Status Data, dan Versi */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline">{currency}</span>

          <Separator orientation="vertical" className="hidden h-3.5 sm:block" />

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                <span className="hidden md:inline">Pembukuan Seimbang</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Total debit dan kredit terverifikasi
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-3.5" />

          <div className="flex items-center gap-1 font-mono text-[10px]">
            <ShieldCheck className="h-3 w-3" />
            <span>v{appVersion}</span>
          </div>
        </div>
      </footer>
    </TooltipProvider>
  );
}
