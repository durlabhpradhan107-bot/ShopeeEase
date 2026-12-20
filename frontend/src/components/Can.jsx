import { useAuth } from "../context/AuthContext";

const Can = ({ perform, children, fallback = null }) => {
  const { hasPermission, hasAnyPermission } = useAuth();

  const allowed = Array.isArray(perform)
    ? hasAnyPermission(perform)
    : hasPermission(perform);

  return allowed ? children : fallback;
};

export default Can;
