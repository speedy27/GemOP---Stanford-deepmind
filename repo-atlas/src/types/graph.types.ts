import type { Node, Edge } from "@xyflow/react";

// Graph node types
export type GraphNodeType =
  | "module"
  | "file"
  | "function"
  | "class"
  | "entry-point"
  | "external-service";

export interface BaseNodeData extends Record<string, unknown> {
  label: string;
  type: GraphNodeType;
  filePath?: string;
  metadata?: Record<string, unknown>;
}

export interface ModuleNodeData extends BaseNodeData {
  type: "module";
  fileCount: number;
  languages: string[];
  description?: string;
  responsibilities?: string[];
}

export interface FileNodeData extends BaseNodeData {
  type: "file";
  language: string;
  lineCount: number;
  imports: string[];
  exports: string[];
  functions: string[];
  complexity: number;
}

export interface FunctionNodeData extends BaseNodeData {
  type: "function";
  signature: string;
  parameters: ParameterInfo[];
  returnType?: string;
  complexity: number;
  callers: string[];
  callees: string[];
}

export interface ParameterInfo {
  name: string;
  type?: string;
  optional?: boolean;
}

export interface ClassNodeData extends BaseNodeData {
  type: "class";
  methods: string[];
  properties: string[];
  extends?: string;
  implements?: string[];
}

export interface EntryPointNodeData extends BaseNodeData {
  type: "entry-point";
  entryType: "route" | "cli" | "worker" | "main" | "test" | "job";
  path?: string;
  method?: string;
}

export interface ExternalServiceNodeData extends BaseNodeData {
  type: "external-service";
  serviceType: "database" | "api" | "queue" | "cache" | "storage";
  technology?: string;
  configFile?: string;
}

export type RepoAtlasNodeData =
  | ModuleNodeData
  | FileNodeData
  | FunctionNodeData
  | ClassNodeData
  | EntryPointNodeData
  | ExternalServiceNodeData;

export type RepoAtlasNode = Node<RepoAtlasNodeData>;

// Edge types
export type GraphEdgeType =
  | "imports"
  | "calls"
  | "extends"
  | "implements"
  | "uses-service"
  | "route-handler";

export interface BaseEdgeData extends Record<string, unknown> {
  type: GraphEdgeType;
  label?: string;
  weight?: number;
  isApproximate?: boolean;
}

export interface ImportEdgeData extends BaseEdgeData {
  type: "imports";
  specifiers?: string[];
}

export interface CallEdgeData extends BaseEdgeData {
  type: "calls";
  callCount?: number;
  contexts?: string[];
}

export type RepoAtlasEdgeData = ImportEdgeData | CallEdgeData | BaseEdgeData;

export type RepoAtlasEdge = Edge<RepoAtlasEdgeData>;

// Graph container
export interface RepoGraph {
  nodes: RepoAtlasNode[];
  edges: RepoAtlasEdge[];
  metadata: GraphMetadata;
}

export interface GraphMetadata {
  totalNodes: number;
  totalEdges: number;
  generatedAt: string;
  isApproximate: boolean;
  limitations: string[];
}

// Centrality metrics
export interface NodeCentrality {
  nodeId: string;
  inDegree: number;
  outDegree: number;
  betweenness: number;
  pageRank: number;
  criticalityScore: number;
}

// Graph view options
export type GraphViewLevel = "module" | "file" | "function";
export type GraphLayoutType = "dagre" | "force" | "tree";

export interface GraphViewOptions {
  level: GraphViewLevel;
  layout: GraphLayoutType;
  showLabels: boolean;
  showEdgeLabels: boolean;
  filterLanguages?: string[];
  filterModules?: string[];
  highlightCritical: boolean;
}
