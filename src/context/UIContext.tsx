import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface UIState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

const UICtx = createContext<UIState | undefined>(undefined);
const KEY = 'qwipo_ui_v1';

export function UIProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setCollapsed] = useState<boolean>(false);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const p = JSON.parse(raw);
        if (typeof p.sidebarCollapsed === 'boolean') setCollapsed(p.sidebarCollapsed);
      } catch { /* ignore */ }
    }
  }, []);

  const toggleSidebar = () => {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem(KEY, JSON.stringify({ sidebarCollapsed: next }));
      return next;
    });
  };

  return <UICtx.Provider value={{ sidebarCollapsed, toggleSidebar }}>{children}</UICtx.Provider>;
}

export function useUI() {
  const ctx = useContext(UICtx);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
