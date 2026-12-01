import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/authContext';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="paper-sheet px-6 py-4 text-sm text-[#655e54]">
          Restoring your Sweety logbook...
        </div>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
