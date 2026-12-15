import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { authApi } from '../auth/authApi';
import { getAccessToken } from '../auth/AuthStorage';
import { AuthDialog } from './components/AuthDialog';
import { LandingLeft } from './components/LandingLeft';
import { LandingRight } from './components/LandingRight';

export default function LandingPage(): React.JSX.Element {
  const navigate = useNavigate();

  const [hasToken, setHasToken] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);

  useEffect(() => {
    let mounted = true;

    void getAccessToken()
      .then((token) => {
        if (mounted) {
          setHasToken(Boolean(token));
        }
      })
      .finally(() => {
        if (mounted) {
          setIsCheckingToken(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const { data: profile, isLoading: checkingProfile } = authApi.useGetProfileQuery(undefined, {
    skip: isCheckingToken || !hasToken,
  });

  const isAuthenticated = Boolean(profile);
  const checkingAuth = isCheckingToken || (hasToken && checkingProfile);

  const [open, setOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const handleOpenModal = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setOpen(true);
  };

  const handleSuccess = () => {
    setOpen(false);
    navigate('/home', { replace: true });
  };

  // Redirect otomatis jika user sudah login
  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="grid min-h-screen w-full bg-black text-white lg:grid-cols-[1.15fr_1fr]">
      <LandingLeft />
      <LandingRight
        checkingAuth={checkingAuth}
        onLogin={() => handleOpenModal('login')}
        onRegister={() => handleOpenModal('register')}
      />
      <AuthDialog
        open={open}
        onOpenChange={setOpen}
        authMode={authMode}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
