// src/App.tsx
import { ReduxProvider } from '@/components/ReduxProvider';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { RouterProvider } from 'react-router';
import { router } from './Router';

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ReduxProvider>
        <RouterProvider router={router} />
      </ReduxProvider>
    </GoogleOAuthProvider>
  );
}
