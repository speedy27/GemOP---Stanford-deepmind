"use client";

import { createStore, useStore } from "zustand";
import { createContext, useContext, useRef, type ReactNode } from "react";
import type { FileData, TreeNode, RepoMetadata } from "@/types";

export interface RepoState {
  // Data
  files: Map<string, FileData>;
  fileTree: TreeNode | null;
  metadata: RepoMetadata | null;

  // Status
  isLoading: boolean;
  isProcessing: boolean;
  error: string | null;
  uploadProgress: number;

  // Actions
  setFiles: (files: Map<string, FileData>) => void;
  addFile: (path: string, data: FileData) => void;
  setFileTree: (tree: TreeNode | null) => void;
  setMetadata: (metadata: RepoMetadata | null) => void;
  setLoading: (loading: boolean) => void;
  setProcessing: (processing: boolean) => void;
  setError: (error: string | null) => void;
  setUploadProgress: (progress: number) => void;
  clear: () => void;

  // Computed
  getFile: (path: string) => FileData | undefined;
  getFilesByLanguage: (language: string) => FileData[];
  getTotalFileCount: () => number;
}

export const createRepoStore = (initialState?: Partial<RepoState>) => {
  return createStore<RepoState>((set, get) => ({
    // Initial state
    files: new Map(),
    fileTree: null,
    metadata: null,
    isLoading: false,
    isProcessing: false,
    error: null,
    uploadProgress: 0,
    ...initialState,

    // Actions
    setFiles: (files) => set({ files }),

    addFile: (path, data) =>
      set((state) => {
        const newFiles = new Map(state.files);
        newFiles.set(path, data);
        return { files: newFiles };
      }),

    setFileTree: (tree) => set({ fileTree: tree }),

    setMetadata: (metadata) => set({ metadata }),

    setLoading: (isLoading) => set({ isLoading }),

    setProcessing: (isProcessing) => set({ isProcessing }),

    setError: (error) => set({ error }),

    setUploadProgress: (progress) => set({ uploadProgress: progress }),

    clear: () =>
      set({
        files: new Map(),
        fileTree: null,
        metadata: null,
        isLoading: false,
        isProcessing: false,
        error: null,
        uploadProgress: 0,
      }),

    // Computed
    getFile: (path) => get().files.get(path),

    getFilesByLanguage: (language) =>
      Array.from(get().files.values()).filter((f) => f.language === language),

    getTotalFileCount: () => get().files.size,
  }));
};

// Context for SSR-safe store
export type RepoStore = ReturnType<typeof createRepoStore>;

export const RepoStoreContext = createContext<RepoStore | null>(null);

export function RepoStoreProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<RepoStore>();
  if (!storeRef.current) {
    storeRef.current = createRepoStore();
  }
  return (
    <RepoStoreContext.Provider value={storeRef.current}>
      {children}
    </RepoStoreContext.Provider>
  );
}

export function useRepoStore<T>(selector: (state: RepoState) => T): T {
  const store = useContext(RepoStoreContext);
  if (!store) {
    throw new Error("useRepoStore must be used within RepoStoreProvider");
  }
  return useStore(store, selector);
}
