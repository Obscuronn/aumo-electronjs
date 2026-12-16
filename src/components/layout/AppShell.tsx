import { AppSidebar } from '#/components/layout/sidebar/AppSidebar';
import { StatusBar } from '#/components/layout/status-bar/StatusBar';
import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar';
import { Outlet } from 'react-router';

export function AppShell() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      {/* Area Utama: Sidebar + Konten Halaman */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <main className="flex-1 overflow-y-auto p-4 md:p-6">
              <Outlet />
            </main>
          </SidebarInset>
        </SidebarProvider>
      </div>

      {/* Bottom Bar ala VS Code — Muncul di Semua Halaman */}
      <StatusBar />
    </div>
  );
}
