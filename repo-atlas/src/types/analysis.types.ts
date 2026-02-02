// Analysis result types

export interface OverviewAnalysis {
  summary: string;
  stack: StackInfo;
  entryPoints: EntryPoint[];
  criticalPaths: CriticalPath[];
  readingRecommendations: ReadingRecommendation[];
  confidence: "high" | "medium" | "low";
  limitations: string[];
}

export interface StackInfo {
  primaryLanguages: LanguageInfo[];
  frameworks: FrameworkDetection[];
}

export interface LanguageInfo {
  name: string;
  percentage: number;
  evidence: string[];
}

export interface FrameworkDetection {
  name: string;
  category: "frontend" | "backend" | "testing" | "build" | "other";
  configFile: string;
  confidence: "high" | "medium" | "low";
}

export interface EntryPoint {
  path: string;
  type: "main" | "route" | "cli" | "worker" | "test" | "job";
  description: string;
  line?: number;
}

export interface CriticalPath {
  name: string;
  description: string;
  files: string[];
}

export interface ReadingRecommendation {
  file: string;
  reason: string;
  priority: number;
}

// Module analysis (Level 2)
export interface ModuleAnalysis {
  id: string;
  name: string;
  path: string;
  description: string;
  responsibilities: string[];
  boundaries: BoundaryInfo;
  interfaces: InterfaceInfo[];
  businessRules: BusinessRule[];
  readFirstFiles: string[];
  connections: ModuleConnections;
  evidence: Evidence[];
}

export interface BoundaryInfo {
  inputs: string[];
  outputs: string[];
  sideEffects: string[];
}

export interface InterfaceInfo {
  type: "route" | "export" | "event" | "cli" | "grpc" | "graphql";
  name: string;
  file: string;
  line: number;
}

export interface BusinessRule {
  description: string;
  location: string;
  confidence: "high" | "medium" | "low";
}

export interface ModuleConnections {
  consumes: string[];
  produces: string[];
  calls: string[];
}

// Critical code analysis
export interface CriticalCodeAnalysis {
  files: CriticalFile[];
  functions: CriticalFunction[];
  approximateCallPaths: CallPath[];
  limitations: string[];
}

export interface CriticalFile {
  path: string;
  criticalityScore: number;
  reasons: string[];
  centralityMetrics: CentralityMetrics;
}

export interface CriticalFunction {
  file: string;
  name: string;
  line: number;
  criticalityScore: number;
  reasons: string[];
}

export interface CallPath {
  name: string;
  description: string;
  path: PathStep[];
  isApproximate: boolean;
}

export interface PathStep {
  file: string;
  function?: string;
  line?: number;
  description: string;
}

export interface CentralityMetrics {
  inDegree: number;
  outDegree: number;
  betweenness: number;
  pageRank: number;
}

// Reading order
export interface ReadingOrder {
  steps: ReadingStep[];
  estimatedTime: string;
  prerequisites: string[];
}

export interface ReadingStep {
  order: number;
  file: string;
  purpose: string;
  keyPoints: string[];
  prerequisites: number[];
}

// Security analysis
export interface SecurityAnalysis {
  summary: string;
  riskLevel: "low" | "medium" | "high" | "unknown";
  entryPoints: SecurityEntryPoint[];
  authMiddleware: AuthMiddleware[];
  secretPatterns: SecretPattern[];
  externalConnections: ExternalConnection[];
  limitations: string[];
}

export interface SecurityEntryPoint {
  path: string;
  type: "http" | "cli" | "websocket" | "grpc" | "queue";
  method?: string;
  route?: string;
  hasAuth: boolean | "unknown";
}

export interface AuthMiddleware {
  file: string;
  name: string;
  type: "jwt" | "session" | "oauth" | "apiKey" | "custom" | "unknown";
  appliedTo: string[];
}

export interface SecretPattern {
  file: string;
  line: number;
  pattern: string;
  severity: "signal" | "warning";
  description: string;
}

export interface ExternalConnection {
  type: "database" | "api" | "queue" | "cache" | "storage";
  technology?: string;
  configFile?: string;
  connectionString?: string;
}

// Evidence for all analyses
export interface Evidence {
  file: string;
  line?: number;
  excerpt?: string;
  description: string;
}
