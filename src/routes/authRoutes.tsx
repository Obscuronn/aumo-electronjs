import AuthPage from '@/features/auth/AuthForm';
import LoginPage from '@/features/auth/LoginPage';
import RegisterPage from '@/features/auth/RegisterPage';
import type { RouteObject } from 'react-router';

export const authRoutes: RouteObject = {
  path: '/auth',
  children: [
    { path: 'auth', element: <AuthPage /> },
    { path: 'login', element: <LoginPage /> },
    { path: 'register', element: <RegisterPage /> },
  ],
};
