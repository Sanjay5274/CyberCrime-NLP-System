import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PoliceDashboard from './pages/PoliceDashboard';
import LoginPage from './pages/LoginPage';
import MfaSetupPage from './pages/MfaSetupPage';
import MfaVerifyPage from './pages/MfaVerifyPage';
import { useAuthStore } from './stores/useAuthStore';
import { Toaster } from 'react-hot-toast';

function App() {
  const { authUser, checkAuth, isCheckingAuth, mfaRequired, mfaSetup } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#05070a] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route 
          path="/" 
          element={authUser ? <PoliceDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/login" 
          element={
            !authUser ? (
              mfaRequired ? (
                mfaSetup ? <Navigate to="/mfa/setup" /> : <Navigate to="/mfa/verify" />
              ) : (
                <LoginPage />
              )
            ) : (
              <Navigate to="/" />
            )
          } 
        />
        <Route 
          path="/mfa/setup" 
          element={mfaRequired && mfaSetup && !authUser ? <MfaSetupPage /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/mfa/verify" 
          element={mfaRequired && !mfaSetup && !authUser ? <MfaVerifyPage /> : <Navigate to="/login" />} 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
