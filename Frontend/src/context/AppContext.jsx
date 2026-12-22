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

const TOKEN_STORAGE_KEY = "auth_token";

const normalizeBackendUrl = (url) => (url || "").trim().replace(/\/+$/, "");

const readStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
};

const writeStoredToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors (e.g., restricted private mode)
  }
};

export const AppContextProvider = ({ children }) => {
  const backendUrl = normalizeBackendUrl(import.meta.env.VITE_BACKEND_URL);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [authToken, setAuthTokenState] = useState(readStoredToken);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const setAuthToken = useCallback((token) => {
    const clean = token || "";
    writeStoredToken(clean);
    setAuthTokenState(clean);
  }, []);

  const getAuthHeaders = useCallback(() => {
    const token = authToken || readStoredToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [authToken]);

  const checkAuthStatus = useCallback(
    async (signal) => {
      try {
        const response = await fetch(`${backendUrl}/api/user/Me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
          credentials: "include",
          signal,
        });

        if (response.status === 401) {
          setAuthToken("");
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
    [backendUrl, getAuthHeaders, setAuthToken]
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
        headers: getAuthHeaders(),
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setAuthToken("");
      setIsLoggedIn(false);
      setUser(null);
      navigate("/");
    }
  }, [backendUrl, getAuthHeaders, setAuthToken, navigate]);

  const value = useMemo(
    () => ({
      backendUrl,
      isLoggedIn,
      setIsLoggedIn,
      user,
      setUser,
      authToken,
      setAuthToken,
      getAuthHeaders,
      isLoading,
      logout,
      checkAuthStatus,
    }),
    [
      backendUrl,
      isLoggedIn,
      user,
      authToken,
      setAuthToken,
      getAuthHeaders,
      isLoading,
      logout,
      checkAuthStatus,
    ]
  );

  // Render immediately so public pages don't block on backend cold starts
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
