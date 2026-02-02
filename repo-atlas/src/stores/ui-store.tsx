"use client";

import { createStore, useStore } from "zustand";
import { createContext, useContext, useRef, type ReactNode } from "react";

export interface UIState {
  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;

  // Modals
  apiKeyModalOpen: boolean;
  exportModalOpen: boolean;
  settingsModalOpen: boolean;

  // Theme
  theme: "light" | "dark" | "system";

  // API Key (stored in localStorage in real app)
  apiKey: string | null;

  // Active view
  activeView:
    | "upload"
    | "overview"
    | "architecture"
    | "modules"
    | "critical"
    | "reading-order"
    | "security"
    | "ask"
    | "export";

  // Actions
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  setApiKeyModalOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;

  setTheme: (theme: "light" | "dark" | "system") => void;
  setApiKey: (key: string | null) => void;
  setActiveView: (view: UIState["activeView"]) => void;
}

export const createUIStore = (initialState?: Partial<UIState>) => {
  return createStore<UIState>((set) => ({
    // Initial state
    sidebarOpen: true,
    sidebarCollapsed: false,
    apiKeyModalOpen: false,
    exportModalOpen: false,
    settingsModalOpen: false,
    theme: "system",
    apiKey: null,
    activeView: "upload",
    ...initialState,

    // Actions
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

    setApiKeyModalOpen: (apiKeyModalOpen) => set({ apiKeyModalOpen }),
    setExportModalOpen: (exportModalOpen) => set({ exportModalOpen }),
    setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),

    setTheme: (theme) => set({ theme }),
    setApiKey: (apiKey) => set({ apiKey }),
    setActiveView: (activeView) => set({ activeView }),
  }));
};

// Context for SSR-safe store
export type UIStore = ReturnType<typeof createUIStore>;

export const UIStoreContext = createContext<UIStore | null>(null);

export function UIStoreProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<UIStore>();
  if (!storeRef.current) {
    storeRef.current = createUIStore();
  }
  return (
    <UIStoreContext.Provider value={storeRef.current}>
      {children}
    </UIStoreContext.Provider>
  );
}

export function useUIStore<T>(selector: (state: UIState) => T): T {
  const store = useContext(UIStoreContext);
  if (!store) {
    throw new Error("useUIStore must be used within UIStoreProvider");
  }
  return useStore(store, selector);
}
