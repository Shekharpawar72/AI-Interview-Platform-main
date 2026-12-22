import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

const normalizeBackendUrl = (url) => (url || "").trim().replace(/\/+$/, "");

export const AppContextProvider = ({ children }) => {
  const backendUrl = normalizeBackendUrl(import.meta.env.VITE_BACKEND_URL);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const checkAuthStatus = useCallback(
    async (signal) => {
      try {
        const response = await fetch(`${backendUrl}/api/user/Me`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          signal,
        });

        if (response.status === 401) {
          setIsLoggedIn(false);
          setUser(null);
          return;
        }

        const data = await response.json();

        if (data.success) {
          setIsLoggedIn(true);
          setUser(data.user);
        } else {
          setIsLoggedIn(false);
          setUser(null);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error checking user status:", error);
          setIsLoggedIn(false);
          setUser(null);
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [backendUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    checkAuthStatus(controller.signal);
    return () => controller.abort();
  }, [checkAuthStatus]);

  const logout = useCallback(async () => {
    try {
      await fetch(`${backendUrl}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggedIn(false);
      setUser(null);
      navigate("/");
    }
  }, [backendUrl, navigate]);

  const value = useMemo(
    () => ({
      backendUrl,
      isLoggedIn,
      setIsLoggedIn,
      user,
      setUser,
      isLoading,
      logout,
      checkAuthStatus,
    }),
    [backendUrl, isLoggedIn, user, isLoading, logout, checkAuthStatus]
  );

  // Render immediately so public pages don't block on backend cold starts
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
