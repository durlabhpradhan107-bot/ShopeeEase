import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import axiosInstance, { configureAxiosAuth } from "../services/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const tokenRef = useRef(null);
  tokenRef.current = accessToken;

  const updateAccessToken = useCallback((token) => {
    tokenRef.current = token;
    setAccessToken(token);
  }, []);

  const clearAuth = useCallback(() => {
    tokenRef.current = null;
    setAccessToken(null);
    setUser(null);
    sessionStorage.removeItem("shopeease_admin_session");
  }, []);

  useEffect(() => {
    configureAxiosAuth({
      getToken: () => tokenRef.current,
      setToken: updateAccessToken,
      onLogout: clearAuth,
    });
  }, [updateAccessToken, clearAuth]);

  // Restore session on page reload only when an admin session was started or on /admin routes
  useEffect(() => {
    let isMounted = true;
    const hasSession = sessionStorage.getItem("shopeease_admin_session") === "1";
    const isAdminRoute = window.location.pathname.startsWith("/admin") &&
      window.location.pathname !== "/admin/login" &&
      window.location.pathname !== "/admin/logout";

    if (!hasSession && !isAdminRoute) {
      setLoading(false);
      return;
    }

    const initAuth = async () => {
      try {
        const { data } = await axiosInstance.post("admin/token/refresh/");
        if (!isMounted) return;
        updateAccessToken(data.access);
        const meRes = await axiosInstance.get("admin/me/");
        if (isMounted) {
          setUser(meRes.data);
        }
      } catch {
        if (isMounted) {
          clearAuth();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    initAuth();
    return () => {
      isMounted = false;
    };
  }, [updateAccessToken, clearAuth]);

  const login = async (email, password) => {
    const { data } = await axiosInstance.post("admin/login/", { email, password });
    sessionStorage.setItem("shopeease_admin_session", "1");
    updateAccessToken(data.access);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await axiosInstance.post("admin/logout/");
    } finally {
      clearAuth();
    }
  };

  const hasPermission = useCallback(
    (perm) => {
      if (!user) return false;
      if (user.is_superuser) return true;
      return Array.isArray(user.permissions) && user.permissions.includes(perm);
    },
    [user]
  );

  const hasAnyPermission = useCallback(
    (perms = []) => {
      if (!perms.length) return true;
      if (!user) return false;
      if (user.is_superuser) return true;
      return perms.some((perm) => hasPermission(perm));
    },
    [user, hasPermission]
  );

  const value = {
    user,
    accessToken,
    loading,
    isAuthenticated: Boolean(user && accessToken),
    login,
    logout,
    hasPermission,
    hasAnyPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
