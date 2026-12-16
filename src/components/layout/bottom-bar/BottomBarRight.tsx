import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Keyboard, PanelBottom, ZoomIn } from 'lucide-react';

interface BottomBarRightProps {
  zoom?: number;
  onZoomChange?: (value: number) => void;
  onToggleConsole?: () => void;
  version?: string;
}

const ZOOM_LEVELS = [90, 100, 110, 125];

export function BottomBarRight({
  zoom = 100,
  onZoomChange,
  onToggleConsole,
  version = 'v1.0.0',
}: BottomBarRightProps) {
  return (
    <div className="flex items-center gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleConsole}
            className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <PanelBottom className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Toggle Panel Bawah</TooltipContent>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground gap-1"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            <span>{zoom}%</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="min-w-24">
          {ZOOM_LEVELS.map((level) => (
            <DropdownMenuItem
              key={level}
              onClick={() => onZoomChange?.(level)}
              className="text-xs justify-between"
            >
              <span>{level}%</span>
              {zoom === level && <span>✓</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" side="top" className="w-56 p-3 text-xs">
          <p className="font-medium mb-2">Pintasan Cepat</p>
          <div className="space-y-1 text-muted-foreground">
            <div className="flex justify-between">
              <span>Command Palette</span>
              <kbd className="px-1 bg-muted rounded">Ctrl + K</kbd>
            </div>
            <div className="flex justify-between">
              <span>Toggle Sidebar</span>
              <kbd className="px-1 bg-muted rounded">Ctrl + B</kbd>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="h-3.5" />
      <span className="text-label-small text-muted-foreground px-1">{version}</span>
    </div>
  );
}
