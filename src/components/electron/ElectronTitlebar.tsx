import { Button } from '#/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator } from '#/components/ui/button-group';
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from '#/components/ui/menubar';
import { Separator } from '#/components/ui/separator';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Info,
  Minus,
  RotateCw,
  Settings,
  Square,
  X,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { AboutModal } from '../about-modal/AboutModal';
import { useElectronTitlebar } from './useElectronTitlebar';

const dragRegionStyle = { WebkitAppRegion: 'drag' } as CSSProperties;
const noDragRegionStyle = { WebkitAppRegion: 'no-drag' } as CSSProperties;

export function ElectronTitlebar() {
  const titlebar = useElectronTitlebar();
  const isElectron: boolean = titlebar.isElectron;
  const {
    isMaximized,
    isAboutOpen,
    goBack,
    goForward,
    reloadPage,
    openAbout,
    closeAbout,
    minimizeWindow,
    toggleMaximizeWindow,
    closeWindow,
  } = titlebar;

  if (!isElectron) return null;

  return (
    <>
      <header
        style={dragRegionStyle}
        className="sticky top-0 z-50 flex h-9 w-full select-none items-center justify-between border-b bg-background/95 px-2 text-xs backdrop-blur supports-backdrop-filter:bg-background/80"
      >
        {/* Kiri: Brand, Navigasi Cepat (ButtonGroup), & Menu Bar */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-1.5 font-semibold tracking-tight text-foreground">
            <span className="flex h-4 w-4 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground">
              A
            </span>
            <span>Aumo Finance</span>
          </div>

          <Separator orientation="vertical" className="h-4" />

          {/* Navigasi Kembali / Maju / Muat Ulang memakai ButtonGroup */}
          <div style={noDragRegionStyle}>
            <ButtonGroup className="h-6">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={goBack}
                title="Kembali"
                aria-label="Kembali"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </Button>
              <ButtonGroupSeparator />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={goForward}
                title="Maju"
                aria-label="Maju"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <ButtonGroupSeparator />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={reloadPage}
                title="Muat Ulang"
                aria-label="Muat Ulang"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
              >
                <RotateCw className="h-3 w-3" />
              </Button>
            </ButtonGroup>
          </div>

          <Separator orientation="vertical" className="h-4" />

          {/* Menu Bar shadcn (Pengaturan & Tentang) */}
          <div style={noDragRegionStyle}>
            <Menubar className="h-6 border-none bg-transparent p-0 shadow-none">
              <MenubarMenu>
                <MenubarTrigger className="h-6 gap-1.5 px-2 text-xs font-normal text-muted-foreground hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground">
                  <Settings className="h-3.5 w-3.5" />
                  <span>Pengaturan</span>
                </MenubarTrigger>
                <MenubarContent align="start" className="min-w-44 text-xs">
                  <MenubarItem onClick={reloadPage}>
                    <RotateCw className="mr-2 h-3.5 w-3.5" />
                    Muat Ulang Aplikasi
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem onClick={openAbout}>
                    <Info className="mr-2 h-3.5 w-3.5" />
                    Tentang Aumo Finance
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
          </div>
        </div>

        {/* Tengah: Area Drag Jendela */}
        <div className="h-full flex-1" />

        {/* Kanan: Kontrol Window Gaya Desktop memakai ButtonGroup */}
        <div style={noDragRegionStyle} className="-mr-2 flex h-full items-center">
          <ButtonGroup className="h-full">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={minimizeWindow}
              aria-label="Minimize"
              title="Minimize"
              className="h-full w-11 rounded-none text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleMaximizeWindow}
              aria-label={isMaximized ? 'Restore' : 'Maximize'}
              title={isMaximized ? 'Restore' : 'Maximize'}
              className="h-full w-11 rounded-none text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {isMaximized ? (
                <Copy className="h-3 w-3 rotate-90" />
              ) : (
                <Square className="h-3 w-3" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeWindow}
              aria-label="Close"
              title="Close"
              className="h-full w-11 rounded-none text-muted-foreground hover:bg-[#e81123] hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </ButtonGroup>
        </div>
      </header>

      <AboutModal open={isAboutOpen} onClose={closeAbout} />
    </>
  );
}
