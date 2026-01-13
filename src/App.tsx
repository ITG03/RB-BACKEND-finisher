import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/Toast';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import { LoginPage } from './pages/LoginPage';

const SignupPage = lazy(() => import('./pages/SignupPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminSignupPage = lazy(() => import('./pages/AdminSignupPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DocumentsPage = lazy(() => import('./pages/DocumentsPage'));
const PublicDocumentsPage = lazy(() => import('./pages/PublicDocumentsPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminDocumentView = lazy(() => import('./pages/AdminDocumentView'));
const AdminUserDetailsPage = lazy(() => import('./pages/AdminUserDetailsPage'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));
const AdminAuditLogsPage = lazy(() => import('./pages/AdminAuditLogsPage'));
const LearningPage = lazy(() => import('./pages/LearningPage'));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage'));
const AdminLearningPage = lazy(() => import('./pages/AdminLearningPage'));
const FinancesPage = lazy(() => import('./pages/FinancesPage'));
const AdminFinancesPage = lazy(() => import('./pages/AdminFinancesPage'));
const AdminFinancialProductsPage = lazy(() => import('./pages/AdminFinancialProductsPage'));
const ClientFinancesPage = lazy(() => import('./pages/ClientFinancesPage'));
const AccountSettingsPage = lazy(() => import('./pages/AccountSettingsPage'));

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/signup" element={<AdminSignupPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/documents"
                element={
                  <ProtectedRoute>
                    <DocumentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/library"
                element={
                  <PublicDocumentsPage />
                }
              />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <AccountSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/finances"
                element={
                  <ProtectedRoute>
                    <ClientFinancesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/document/:id"
                element={
                  <AdminRoute>
                    <AdminDocumentView />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/user/:id"
                element={
                  <AdminRoute>
                    <AdminUserDetailsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <AdminUsersPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <AdminRoute>
                    <AdminAuditLogsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/learning"
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <LearningPage />
                  </Suspense>
                }
              />
              <Route
                path="/learning/course/:id"
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <CourseDetailPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/learning"
                element={
                  <AdminRoute>
                    <AdminLearningPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/finances"
                element={
                  <AdminRoute>
                    <AdminFinancesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/financial-products"
                element={
                  <AdminRoute>
                    <AdminFinancialProductsPage />
                  </AdminRoute>
                }
              />
              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </Suspense>
            </ToastProvider>
          </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
