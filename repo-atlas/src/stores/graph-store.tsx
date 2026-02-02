"use client";

import { createStore, useStore } from "zustand";
import { createContext, useContext, useRef, type ReactNode } from "react";
import type {
  RepoAtlasNode,
  RepoAtlasEdge,
  GraphMetadata,
  GraphViewLevel,
  GraphLayoutType,
  NodeCentrality,
} from "@/types";

export interface GraphState {
  // Graph data
  nodes: RepoAtlasNode[];
  edges: RepoAtlasEdge[];
  metadata: GraphMetadata | null;
  centrality: Map<string, NodeCentrality>;

  // View options
  viewLevel: GraphViewLevel;
  layoutType: GraphLayoutType;
  showLabels: boolean;
  showEdgeLabels: boolean;
  highlightCritical: boolean;
  filterLanguages: string[];
  filterModules: string[];

  // Selection
  selectedNodeId: string | null;
  hoveredNodeId: string | null;

  // Status
  isLoading: boolean;
  error: string | null;

  // Actions
  setNodes: (nodes: RepoAtlasNode[]) => void;
  setEdges: (edges: RepoAtlasEdge[]) => void;
  setMetadata: (metadata: GraphMetadata) => void;
  setCentrality: (centrality: Map<string, NodeCentrality>) => void;

  setViewLevel: (level: GraphViewLevel) => void;
  setLayoutType: (layout: GraphLayoutType) => void;
  setShowLabels: (show: boolean) => void;
  setShowEdgeLabels: (show: boolean) => void;
  setHighlightCritical: (highlight: boolean) => void;
  setFilterLanguages: (languages: string[]) => void;
  setFilterModules: (modules: string[]) => void;

  setSelectedNode: (nodeId: string | null) => void;
  setHoveredNode: (nodeId: string | null) => void;

  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  clear: () => void;

  // Computed
  getNode: (id: string) => RepoAtlasNode | undefined;
  getNodeCentrality: (id: string) => NodeCentrality | undefined;
  getFilteredNodes: () => RepoAtlasNode[];
  getFilteredEdges: () => RepoAtlasEdge[];
}

export const createGraphStore = (initialState?: Partial<GraphState>) => {
  return createStore<GraphState>((set, get) => ({
    // Initial state
    nodes: [],
    edges: [],
    metadata: null,
    centrality: new Map(),

    viewLevel: "module",
    layoutType: "dagre",
    showLabels: true,
    showEdgeLabels: false,
    highlightCritical: true,
    filterLanguages: [],
    filterModules: [],

    selectedNodeId: null,
    hoveredNodeId: null,

    isLoading: false,
    error: null,
    ...initialState,

    // Actions
    setNodes: (nodes) => set({ nodes }),
    setEdges: (edges) => set({ edges }),
    setMetadata: (metadata) => set({ metadata }),
    setCentrality: (centrality) => set({ centrality }),

    setViewLevel: (viewLevel) => set({ viewLevel }),
    setLayoutType: (layoutType) => set({ layoutType }),
    setShowLabels: (showLabels) => set({ showLabels }),
    setShowEdgeLabels: (showEdgeLabels) => set({ showEdgeLabels }),
    setHighlightCritical: (highlightCritical) => set({ highlightCritical }),
    setFilterLanguages: (filterLanguages) => set({ filterLanguages }),
    setFilterModules: (filterModules) => set({ filterModules }),

    setSelectedNode: (selectedNodeId) => set({ selectedNodeId }),
    setHoveredNode: (hoveredNodeId) => set({ hoveredNodeId }),

    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),

    clear: () =>
      set({
        nodes: [],
        edges: [],
        metadata: null,
        centrality: new Map(),
        selectedNodeId: null,
        hoveredNodeId: null,
        isLoading: false,
        error: null,
      }),

    // Computed
    getNode: (id) => get().nodes.find((n) => n.id === id),
    getNodeCentrality: (id) => get().centrality.get(id),

    getFilteredNodes: () => {
      const state = get();
      let filtered = state.nodes;

      // Filter by view level
      filtered = filtered.filter((n) => {
        if (state.viewLevel === "module") return n.data.type === "module";
        if (state.viewLevel === "file")
          return n.data.type === "file" || n.data.type === "module";
        return true;
      });

      // Filter by languages
      if (state.filterLanguages.length > 0) {
        filtered = filtered.filter((n) => {
          if (n.data.type === "file") {
            return state.filterLanguages.includes(
              (n.data as { language: string }).language
            );
          }
          return true;
        });
      }

      // Filter by modules
      if (state.filterModules.length > 0) {
        filtered = filtered.filter((n) => {
          if (n.data.type === "module") {
            return state.filterModules.includes(n.id);
          }
          return true;
        });
      }

      return filtered;
    },

    getFilteredEdges: () => {
      const state = get();
      const filteredNodeIds = new Set(
        state.getFilteredNodes().map((n) => n.id)
      );
      return state.edges.filter(
        (e) => filteredNodeIds.has(e.source) && filteredNodeIds.has(e.target)
      );
    },
  }));
};

// Context for SSR-safe store
export type GraphStore = ReturnType<typeof createGraphStore>;

export const GraphStoreContext = createContext<GraphStore | null>(null);

export function GraphStoreProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<GraphStore>();
  if (!storeRef.current) {
    storeRef.current = createGraphStore();
  }
  return (
    <GraphStoreContext.Provider value={storeRef.current}>
      {children}
    </GraphStoreContext.Provider>
  );
}

export function useGraphStore<T>(selector: (state: GraphState) => T): T {
  const store = useContext(GraphStoreContext);
  if (!store) {
    throw new Error("useGraphStore must be used within GraphStoreProvider");
  }
  return useStore(store, selector);
}
