import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { AuthState, LoginPayload, RegisterPayload, User, UserRole } from "./types";
import { apiGetMe, apiLogin, apiRegister } from "./api";

export interface AuthContextValue extends AuthState {
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  /** When true, the app is in demo mode — NOT real authentication. */
  isDemo: boolean;
  /** Enter demo mode with a local role (clearly labeled as insecure). */
  demoLogin: (role: UserRole) => void;
  /** Whether the backend is reachable. */
  backendOnline: boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "ogx_auth_token";
const DEMO_KEY = "ogx_demo_mode";
const DEMO_ROLE_KEY = "ogx_demo_role";

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore
  }
}

/** Fake user for demo mode — clearly not a real account. */
function demoUser(role: UserRole): User {
  return {
    id: "demo-000",
    email: "demo@onionguard.local",
    name: "Demo User",
    role,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(readToken);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(() => {
    try {
      return localStorage.getItem(DEMO_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [backendOnline, setBackendOnline] = useState(true);

  // On mount: if we have a stored token, try to fetch the user profile.
  useEffect(() => {
    if (isDemo) {
      // Restore demo user from localStorage
      try {
        const role = (localStorage.getItem(DEMO_ROLE_KEY) as UserRole) || "VIEWER";
        setUser(demoUser(role));
      } catch {
        setUser(demoUser("VIEWER"));
      }
      setIsLoading(false);
      return;
    }

    if (!token) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    apiGetMe(token)
      .then((u) => {
        if (!cancelled) {
          setUser(u);
          setBackendOnline(true);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setToken(null);
          writeToken(null);
          setUser(null);
          setBackendOnline(false);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, isDemo]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await apiLogin(payload);
      setToken(res.token);
      writeToken(res.token);
      setUser(res.user);
      setIsDemo(false);
      try {
        localStorage.removeItem(DEMO_KEY);
        localStorage.removeItem(DEMO_ROLE_KEY);
      } catch {}
    },
    []
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const res = await apiRegister(payload);
      setToken(res.token);
      writeToken(res.token);
      setUser(res.user);
      setIsDemo(false);
      try {
        localStorage.removeItem(DEMO_KEY);
        localStorage.removeItem(DEMO_ROLE_KEY);
      } catch {}
    },
    []
  );

  const logout = useCallback(() => {
    setToken(null);
    writeToken(null);
    setUser(null);
    setIsDemo(false);
    try {
      localStorage.removeItem(DEMO_KEY);
      localStorage.removeItem(DEMO_ROLE_KEY);
    } catch {}
  }, []);

  const demoLogin = useCallback(
    (role: UserRole) => {
      setUser(demoUser(role));
      setIsDemo(true);
      try {
        localStorage.setItem(DEMO_KEY, "true");
        localStorage.setItem(DEMO_ROLE_KEY, role);
      } catch {}
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      isDemo,
      demoLogin,
      backendOnline,
    }),
    [user, token, isLoading, login, register, logout, isDemo, demoLogin, backendOnline]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
