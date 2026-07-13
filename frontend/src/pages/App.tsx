import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Samples from './pages/Samples';
import SampleDetail from './pages/SampleDetail';
import Preparation from './pages/Preparation';
import AnalyticalTests from './pages/AnalyticalTests';
import QualityControl from './pages/QualityControl';
import Reports from './pages/Reports';
import ReportDetail from './pages/ReportDetail';
import UsersPage from './pages/UsersPage';
import AuditLog from './pages/AuditLog';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-400">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/samples" element={<ProtectedRoute><Samples /></ProtectedRoute>} />
      <Route path="/samples/:id" element={<ProtectedRoute><SampleDetail /></ProtectedRoute>} />
      <Route path="/preparation" element={<ProtectedRoute><Preparation /></ProtectedRoute>} />
      <Route path="/analytical-tests" element={<ProtectedRoute><AnalyticalTests /></ProtectedRoute>} />
      <Route path="/quality-control" element={<ProtectedRoute><QualityControl /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/reports/:id" element={<ProtectedRoute><ReportDetail /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
      <Route path="/audit-log" element={<ProtectedRoute><AuditLog /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
