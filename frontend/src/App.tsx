import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProcessFlow from './pages/ProcessFlow';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Samples from './pages/Samples';
import SampleDetail from './pages/SampleDetail';
import Dispatch, { DispatchDetail } from './pages/Dispatch';
import Preparation from './pages/Preparation';
import AnalyticalTests from './pages/AnalyticalTests';
import GoldLab from './pages/GoldLab';
import FireAssayDetail from './pages/FireAssayDetail';
import IcpLab from './pages/IcpLab';
import IcpBatchDetail from './pages/IcpBatchDetail';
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
      <Route path="/process-flow" element={<ProtectedRoute><ProcessFlow /></ProtectedRoute>} />
      <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
      <Route path="/samples" element={<ProtectedRoute><Samples /></ProtectedRoute>} />
      <Route path="/samples/:id" element={<ProtectedRoute><SampleDetail /></ProtectedRoute>} />
      <Route path="/dispatches" element={<ProtectedRoute><Dispatch /></ProtectedRoute>} />
      <Route path="/dispatches/:id" element={<ProtectedRoute><DispatchDetail /></ProtectedRoute>} />
      <Route path="/preparation" element={<ProtectedRoute><Preparation /></ProtectedRoute>} />
      <Route path="/analytical-tests" element={<ProtectedRoute><AnalyticalTests /></ProtectedRoute>} />
      <Route path="/gold-lab" element={<ProtectedRoute><GoldLab /></ProtectedRoute>} />
      <Route path="/gold-lab/:id" element={<ProtectedRoute><FireAssayDetail /></ProtectedRoute>} />
      <Route path="/icp-lab" element={<ProtectedRoute><IcpLab /></ProtectedRoute>} />
      <Route path="/icp-lab/batches/:id" element={<ProtectedRoute><IcpBatchDetail /></ProtectedRoute>} />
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
