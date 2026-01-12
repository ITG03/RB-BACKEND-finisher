import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from './ErrorBoundary';

interface AdminRouteProps {
  children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { user, loading, isAdmin } = useAuth();

  console.log('AdminRoute children:', children);
  console.log('AdminRoute user:', user);
  console.log('AdminRoute isAdmin:', isAdmin);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-alabaster">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;
  return isAdmin ? (
    <>{children}</>
  ) : (
    <Navigate to="/dashboard" />
  );
}
