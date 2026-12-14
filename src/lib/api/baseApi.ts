import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithJwt } from './baseQueryWithJwt';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithJwt,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  refetchOnMountOrArgChange: false,
  keepUnusedDataFor: 300,
  tagTypes: [
    'AumoBackend',
    'Auth',
    'ChartOfAccounts',
    'Journals',
    'JournalEntry',
    'Periods',
    'Dashboard',
    'Reports',
    'Settings',
    'Notifications',
    'Summary',
    'FinancialStatements',
    'GeneralLedgers',
    'Worksheet',
    'MarketData',
    'Health',
  ],
  endpoints: () => ({}),
});
