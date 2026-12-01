import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRole }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-slate-600">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const loginPath = allowedRole === 'admin' ? '/auth/admin' : '/auth/student';
    return <Navigate to={loginPath} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const targetHome = user.role === 'admin' ? '/admin' : '/student/catalog';
    return <Navigate to={targetHome} replace />;
  }

  return <Outlet />;
}
