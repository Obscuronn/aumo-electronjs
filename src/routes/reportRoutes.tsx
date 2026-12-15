import IncomeStatementPage from '@/features/reports/financial-statements/IncomeStatementPage';
import RetainedEarningsPage from '@/features/reports/financial-statements/RetainedEarningsPage';
import CashFlowPage from '@/features/reports/financial-statements/StatementOfCashFlowPage';
import FinancialPositionPage from '@/features/reports/financial-statements/StatementOfFinancialPositionPage';
import PermanentLedgerPage from '@/features/reports/general-ledgers/PermanentPage';
import TemporaryLedgerPage from '@/features/reports/general-ledgers/TemporaryPage';
import AdjustingJournalPage from '@/features/reports/journals/AdjustingPage';
import ClosingJournalPage from '@/features/reports/journals/ClosingPage';
import GeneralJournalPage from '@/features/reports/journals/GeneralPage';
import ReportsIndex from '@/features/reports/reports-page/ReportsPage';
import AdjustedTrialBalancePage from '@/features/reports/trial-balances/AdjustedPage';
import PostClosingTrialBalancePage from '@/features/reports/trial-balances/PostClosingPage';
import UnadjustedTrialBalancePage from '@/features/reports/trial-balances/UnadjustedPage';
import WorksheetPage from '@/features/reports/worksheet/WorksheetPage';
import type { RouteObject } from 'react-router';

export const reportRoutes: RouteObject = {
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
};
