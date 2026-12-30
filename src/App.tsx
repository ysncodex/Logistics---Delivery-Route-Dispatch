import { useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { setSession } from './features/auth/authSlice';
import { fetchSeedShipments, hydrateShipmentsFromStorage, STORAGE_KEY } from './features/shipments/shipmentsSlice';
import { store } from './app/store';
import { subscribeToAuth } from './services/authService';
import type { Shipment } from './types/shipment';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import DriverWorkspacePage from './pages/DriverWorkspacePage';

function AuthBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => dispatch(setSession(user)));
    if (store.getState().shipments.ids.length === 0) {
      void dispatch(fetchSeedShipments());
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as Shipment[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            dispatch(hydrateShipmentsFromStorage(parsed));
          }
        } catch {
          return;
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [dispatch]);

  return null;
}

function LoadingScreen() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: '#f4f7f9' }}>
      <Stack alignItems="center" spacing={2}>
        <CircularProgress />
        <Typography color="text.secondary">Restoring your session…</Typography>
      </Stack>
    </Box>
  );
}

function RequireRole({ role, children }: { role: 'admin' | 'user'; children: ReactNode }) {
  const { user, ready } = useAppSelector((state) => state.auth);
  if (!ready) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/workspace'} replace />;
  }
  return children;
}

function LoginRoute() {
  const { user, ready } = useAppSelector((state) => state.auth);
  if (!ready) return <LoadingScreen />;
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/workspace'} replace />;
  }
  return <LoginPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap />
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route
          path="/workspace"
          element={
            <RequireRole role="user">
              <DriverWorkspacePage />
            </RequireRole>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireRole role="admin">
              <AdminPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
