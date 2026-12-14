// src/router.tsx
import { ElectronTitlebar } from '#/components/electron/electron-titlebar';
import { createBrowserRouter, createHashRouter, Outlet, type RouteObject } from 'react-router';

// Import komponen halaman & layout Anda
import LandingPage from '#/features/landing/LandingPage';
import AuthenticatedLayout from '@/components/authenticated-layout';

// Import halaman Auth & Authenticated lainnya sesuai path proyek Anda
import AuthPage from '@/features/auth/AuthForm';
import LoginPage from '@/features/auth/LoginPage';
import RegisterPage from '@/features/auth/RegisterPage';
import ChartOfAccountsPage from '@/features/chart-of-accounts/ChartOfAccountsPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import HomePage from '@/features/home/HomePage';
import JournalEntryPage from '@/features/journal-entry/JournalEntryPage';
import PeriodsPage from '@/features/periods/PeriodsPage';
import SettingsPage from '@/features/settings/SettingsPage';

// Import halaman Reports
import IncomeStatementPage from '@/features/reports/financial-statements/IncomeStatementPage';
import RetainedEarningsPage from '@/features/reports/financial-statements/RetainedEarningsPage';
import CashFlowPage from '@/features/reports/financial-statements/StatementOfCashFlowPage';
import FinancialPositionPage from '@/features/reports/financial-statements/StatementOfFinancialPositionPage';
import ReportsIndex from '@/features/reports/reports-page/ReportsPage';
import WorksheetPage from '@/features/reports/worksheet/WorksheetPage';

import PermanentLedgerPage from '@/features/reports/general-ledgers/PermanentPage';
import TemporaryLedgerPage from '@/features/reports/general-ledgers/TemporaryPage';

import AdjustingJournalPage from '@/features/reports/journals/AdjustingPage';
import ClosingJournalPage from '@/features/reports/journals/ClosingPage';
import GeneralJournalPage from '@/features/reports/journals/GeneralPage';

import AdjustedTrialBalancePage from '@/features/reports/trial-balances/AdjustedPage';
import PostClosingTrialBalancePage from '@/features/reports/trial-balances/PostClosingPage';
import UnadjustedTrialBalancePage from '@/features/reports/trial-balances/UnadjustedPage';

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
      {
        path: '/auth',
        children: [
          { path: 'auth', element: <AuthPage /> },
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      {
        // Pathless layout route pengganti _authenticated.tsx
        element: <AuthenticatedLayout />,
        children: [
          { path: 'chart-of-accounts', element: <ChartOfAccountsPage /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'home', element: <HomePage /> },
          { path: 'journal-entry', element: <JournalEntryPage /> },
          { path: 'periods', element: <PeriodsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          {
            path: 'reports',
            children: [
              { index: true, element: <ReportsIndex /> },
              { path: 'worksheet', element: <WorksheetPage /> },
              {
                path: 'financial-statements',
                children: [
                  { path: 'income-statement', element: <IncomeStatementPage /> },
                  { path: 'retained-earnings', element: <RetainedEarningsPage /> },
                  { path: 'statement-of-cash-flow', element: <CashFlowPage /> },
                  { path: 'statement-of-financial-position', element: <FinancialPositionPage /> },
                ],
              },
              {
                path: 'general-ledgers',
                children: [
                  { path: 'permanent', element: <PermanentLedgerPage /> },
                  { path: 'temporary', element: <TemporaryLedgerPage /> },
                ],
              },
              {
                path: 'journals',
                children: [
                  { path: 'adjusting', element: <AdjustingJournalPage /> },
                  { path: 'closing', element: <ClosingJournalPage /> },
                  { path: 'general', element: <GeneralJournalPage /> },
                ],
              },
              {
                path: 'trial-balances',
                children: [
                  { path: 'adjusted', element: <AdjustedTrialBalancePage /> },
                  { path: 'post-closing', element: <PostClosingTrialBalancePage /> },
                  { path: 'unadjusted', element: <UnadjustedTrialBalancePage /> },
                ],
              },
            ],
          },
        ],
      },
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
