import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedPermissions = [], children }) => {
  const { isAuthenticated, loading, hasAnyPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (allowedPermissions.length > 0 && !hasAnyPermission(allowedPermissions)) {
    return <Navigate to="/admin/403-forbidden" replace />;
  }

  return children;
};

export default ProtectedRoute;
