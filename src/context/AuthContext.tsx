import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppUser, Permission } from '../types';

interface AuthState {
  user: AppUser | null;
  login: (user: AppUser) => void;
  logout: () => void;
  hasPermission: (p: Permission) => boolean;
}

const AuthCtx = createContext<AuthState | undefined>(undefined);
const STORAGE_KEY = 'itc_auth_v2';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const login = (u: AppUser) => {
    setUser(u);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const hasPermission = (p: Permission) => !!user && user.permissions.includes(p);

  return <AuthCtx.Provider value={{ user, login, logout, hasPermission }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
