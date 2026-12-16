import type { ReactNode } from 'react';
import { BottomBarLeft } from './BottomBarLeft';
import { BottomBarRight } from './BottomBarRight';

interface BottomBarProps {
  isSynced?: boolean;
  contextLabel?: string;
  warningCount?: number;
  onWarningClick?: () => void;
  centerContent?: ReactNode;
  zoom?: number;
  onZoomChange?: (value: number) => void;
  onToggleConsole?: () => void;
  version?: string;
}

export function BottomBar({
  isSynced,
  contextLabel,
  warningCount,
  onWarningClick,
  centerContent,
  zoom,
  onZoomChange,
  onToggleConsole,
  version,
}: BottomBarProps) {
  return (
    <footer className="h-7 w-full shrink-0 border-t bg-background/95 backdrop-blur px-2.5 flex items-center justify-between text-xs select-none z-20">
      <BottomBarLeft
        isSynced={isSynced}
        contextLabel={contextLabel}
        warningCount={warningCount}
        onWarningClick={onWarningClick}
      />

      {centerContent && (
        <div className="hidden md:flex items-center gap-3 text-muted-foreground">
          {centerContent}
        </div>
      )}

      <BottomBarRight
        zoom={zoom}
        onZoomChange={onZoomChange}
        onToggleConsole={onToggleConsole}
        version={version}
      />
    </footer>
  );
}
