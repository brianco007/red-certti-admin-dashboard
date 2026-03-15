"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { jwtDecode } from "jwt-decode";
import { getToken, removeToken, refreshToken as doRefresh } from "@/lib/api";
import type { JwtPayload } from "@/lib/types";

interface AuthContextType {
  token: string | null;
  user: JwtPayload | null;
  loading: boolean;
  checkAuth: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  user: null,
  loading: true,
  checkAuth: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<JwtPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(() => {
    const t = getToken();
    if (!t) {
      setTokenState(null);
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const decoded = jwtDecode<JwtPayload>(t);
      const now = Date.now() / 1000;
      if (decoded.exp < now) {
        removeToken();
        setTokenState(null);
        setUser(null);
      } else {
        setTokenState(t);
        setUser(decoded);
        // Auto-refresh si expira en < 5 minutos
        if (decoded.exp - now < 300) {
          doRefresh();
        }
      }
    } catch {
      removeToken();
      setTokenState(null);
      setUser(null);
    }
    setLoading(false);
  }, []);

  const signOut = useCallback(() => {
    removeToken();
    setTokenState(null);
    setUser(null);
    window.location.href = "/login";
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ token, user, loading, checkAuth, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
