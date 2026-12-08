import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, hasSessionCookie } from "./api";
import type { CompanySummary, User } from "./types";

interface AuthState {
  user: User | null;
  company: CompanySummary | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [company, setCompany] = useState<CompanySummary | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!hasSessionCookie()) {
      setUser(null);
      setCompany(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api.get<{ user: User; company: CompanySummary }>("/me");
      setUser(me.user);
      setCompany(me.company);
    } catch {
      setUser(null);
      setCompany(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
    setCompany(null);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return <AuthContext.Provider value={{ user, company, loading, refresh, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return value;
}
