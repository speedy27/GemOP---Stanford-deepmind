"use client";

import { createStore, useStore } from "zustand";
import { createContext, useContext, useRef, type ReactNode } from "react";
import type {
  OverviewAnalysis,
  ModuleAnalysis,
  CriticalCodeAnalysis,
  ReadingOrder,
  SecurityAnalysis,
} from "@/types";

export type AnalysisStatus = "idle" | "loading" | "completed" | "error";

export interface AnalysisState {
  // Analysis results
  overview: OverviewAnalysis | null;
  modules: Map<string, ModuleAnalysis>;
  criticalCode: CriticalCodeAnalysis | null;
  readingOrder: ReadingOrder | null;
  security: SecurityAnalysis | null;

  // Status per analysis type
  overviewStatus: AnalysisStatus;
  modulesStatus: AnalysisStatus;
  criticalCodeStatus: AnalysisStatus;
  readingOrderStatus: AnalysisStatus;
  securityStatus: AnalysisStatus;

  // Errors
  errors: Map<string, string>;

  // Actions
  setOverview: (analysis: OverviewAnalysis) => void;
  setOverviewStatus: (status: AnalysisStatus) => void;

  addModule: (module: ModuleAnalysis) => void;
  setModules: (modules: Map<string, ModuleAnalysis>) => void;
  setModulesStatus: (status: AnalysisStatus) => void;

  setCriticalCode: (analysis: CriticalCodeAnalysis) => void;
  setCriticalCodeStatus: (status: AnalysisStatus) => void;

  setReadingOrder: (order: ReadingOrder) => void;
  setReadingOrderStatus: (status: AnalysisStatus) => void;

  setSecurity: (analysis: SecurityAnalysis) => void;
  setSecurityStatus: (status: AnalysisStatus) => void;

  setError: (key: string, message: string) => void;
  clearError: (key: string) => void;

  clear: () => void;

  // Computed
  getModule: (id: string) => ModuleAnalysis | undefined;
  getAllModules: () => ModuleAnalysis[];
  isAnyLoading: () => boolean;
}

export const createAnalysisStore = (initialState?: Partial<AnalysisState>) => {
  return createStore<AnalysisState>((set, get) => ({
    // Initial state
    overview: null,
    modules: new Map(),
    criticalCode: null,
    readingOrder: null,
    security: null,

    overviewStatus: "idle",
    modulesStatus: "idle",
    criticalCodeStatus: "idle",
    readingOrderStatus: "idle",
    securityStatus: "idle",

    errors: new Map(),
    ...initialState,

    // Actions
    setOverview: (analysis) => set({ overview: analysis }),
    setOverviewStatus: (status) => set({ overviewStatus: status }),

    addModule: (module) =>
      set((state) => {
        const newModules = new Map(state.modules);
        newModules.set(module.id, module);
        return { modules: newModules };
      }),

    setModules: (modules) => set({ modules }),
    setModulesStatus: (status) => set({ modulesStatus: status }),

    setCriticalCode: (analysis) => set({ criticalCode: analysis }),
    setCriticalCodeStatus: (status) => set({ criticalCodeStatus: status }),

    setReadingOrder: (order) => set({ readingOrder: order }),
    setReadingOrderStatus: (status) => set({ readingOrderStatus: status }),

    setSecurity: (analysis) => set({ security: analysis }),
    setSecurityStatus: (status) => set({ securityStatus: status }),

    setError: (key, message) =>
      set((state) => {
        const newErrors = new Map(state.errors);
        newErrors.set(key, message);
        return { errors: newErrors };
      }),

    clearError: (key) =>
      set((state) => {
        const newErrors = new Map(state.errors);
        newErrors.delete(key);
        return { errors: newErrors };
      }),

    clear: () =>
      set({
        overview: null,
        modules: new Map(),
        criticalCode: null,
        readingOrder: null,
        security: null,
        overviewStatus: "idle",
        modulesStatus: "idle",
        criticalCodeStatus: "idle",
        readingOrderStatus: "idle",
        securityStatus: "idle",
        errors: new Map(),
      }),

    // Computed
    getModule: (id) => get().modules.get(id),
    getAllModules: () => Array.from(get().modules.values()),
    isAnyLoading: () => {
      const state = get();
      return (
        state.overviewStatus === "loading" ||
        state.modulesStatus === "loading" ||
        state.criticalCodeStatus === "loading" ||
        state.readingOrderStatus === "loading" ||
        state.securityStatus === "loading"
      );
    },
  }));
};

// Context for SSR-safe store
export type AnalysisStore = ReturnType<typeof createAnalysisStore>;

export const AnalysisStoreContext = createContext<AnalysisStore | null>(null);

export function AnalysisStoreProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<AnalysisStore>();
  if (!storeRef.current) {
    storeRef.current = createAnalysisStore();
  }
  return (
    <AnalysisStoreContext.Provider value={storeRef.current}>
      {children}
    </AnalysisStoreContext.Provider>
  );
}

export function useAnalysisStore<T>(selector: (state: AnalysisState) => T): T {
  const store = useContext(AnalysisStoreContext);
  if (!store) {
    throw new Error("useAnalysisStore must be used within AnalysisStoreProvider");
  }
  return useStore(store, selector);
}
