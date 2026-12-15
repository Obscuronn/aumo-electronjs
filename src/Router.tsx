import { ElectronTitlebar } from '#/components/electron/ElectronTitlebar';
import LandingPage from '#/features/landing/LandingPage';
import { createBrowserRouter, createHashRouter, Outlet, type RouteObject } from 'react-router';
import { appRoutes } from './routes/appRoutes';
import { authRoutes } from './routes/authRoutes';

function DesktopShellLayout() {
  const isElectron = typeof window !== 'undefined' && Boolean(window.electronWindow);

  if (!isElectron) {
    return <Outlet />;
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <ElectronTitlebar />
      <div className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

const routes: RouteObject[] = [
  {
    element: <DesktopShellLayout />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      authRoutes,
      appRoutes,
    ],
  },
];

const isHashRouterRequired = (): boolean => {
  if (typeof window === 'undefined') return false;

  const protocol = window.location?.protocol ?? '';
  const userAgent = window.navigator?.userAgent ?? '';
  const isElectronUA = /electron/i.test(userAgent);

  return protocol === 'file:' || protocol === 'app:' || isElectronUA;
};

export const router = isHashRouterRequired()
  ? createHashRouter(routes)
  : createBrowserRouter(routes);
