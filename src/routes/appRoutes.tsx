import AuthenticatedLayout from '#/components/layout/AuthenticatedLayout';
import ChartOfAccountsPage from '@/features/chart-of-accounts/ChartOfAccountsPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import HomePage from '@/features/home/HomePage';
import JournalEntryPage from '@/features/journal-entry/JournalEntryPage';
import PeriodsPage from '@/features/periods/PeriodsPage';
import SettingsPage from '@/features/settings/SettingsPage';
import type { RouteObject } from 'react-router';
import { reportRoutes } from './reportRoutes';

export const appRoutes: RouteObject = {
  // Pathless layout route pengganti _authenticated.tsx
  element: <AuthenticatedLayout />,
  children: [
    { path: 'chart-of-accounts', element: <ChartOfAccountsPage /> },
    { path: 'dashboard', element: <DashboardPage /> },
    { path: 'home', element: <HomePage /> },
    { path: 'journal-entry', element: <JournalEntryPage /> },
    { path: 'periods', element: <PeriodsPage /> },
    { path: 'settings', element: <SettingsPage /> },
    reportRoutes,
  ],
};
