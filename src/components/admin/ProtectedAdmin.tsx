import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth, type Workspace } from '@/contexts/AdminAuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedAdminProps {
  workspace?: Workspace;
  masterOnly?: boolean;
}

/**
 * Gates an admin route by authentication + (optionally) workspace role.
 * Used as a layout route wrapper around <Outlet />.
 */
export const ProtectedAdmin = ({ workspace, masterOnly }: ProtectedAdminProps) => {
  const { loading, isAuthenticated, isMasterAdmin, hasWorkspace } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (masterOnly && !isMasterAdmin) {
    return <Navigate to="/admin" replace />;
  }

  if (workspace && !hasWorkspace(workspace)) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};
