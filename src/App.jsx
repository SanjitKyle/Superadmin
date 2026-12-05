import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { SuperAdminGuard } from './components/auth/SuperAdminGuard';
import { SuperAdminLayout } from './components/layout/SuperAdminLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { UnauthorizedPage } from './pages/auth/UnauthorizedPage';
import { OverviewPage } from './pages/super-admin/OverviewPage';
import { ClinicsPage } from './pages/super-admin/ClinicsPage';
import { PlansPage } from './pages/super-admin/PlansPage';
import { InvoicesPage } from './pages/super-admin/InvoicesPage';
import { CreateSuperAdminPage } from './pages/super-admin/CreateSuperAdminPage';
import { SystemHealthPage } from './pages/super-admin/SystemHealthPage';
import { GlobalSettingsPage } from './pages/super-admin/GlobalSettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              <Route element={<SuperAdminGuard />}>
                <Route path="/super-admin" element={<SuperAdminLayout />}>
                  <Route index element={<OverviewPage />} />
                  <Route path="clinics" element={<ClinicsPage />} />
                  <Route path="plans" element={<PlansPage />} />
                  <Route path="invoices" element={<InvoicesPage />} />
                  <Route path="create-admin" element={<CreateSuperAdminPage />} />
                  <Route path="system" element={<SystemHealthPage />} />
                  <Route path="settings" element={<GlobalSettingsPage />} />
                </Route>
              </Route>

              <Route path="/" element={<Navigate to="/super-admin" replace />} />
              <Route path="*" element={<Navigate to="/super-admin" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
