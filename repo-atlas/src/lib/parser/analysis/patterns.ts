/**
 * Pattern analysis - Detect common code patterns and anti-patterns
 */

import type { ParsedFile, FunctionInfo, ClassInfo } from "../extractors";

export interface PatternMatch {
  type: PatternType;
  file: string;
  line: number;
  name: string;
  description: string;
  severity: "info" | "warning" | "suggestion";
}

export type PatternType =
  | "singleton"
  | "factory"
  | "observer"
  | "strategy"
  | "decorator"
  | "middleware"
  | "controller"
  | "service"
  | "repository"
  | "dto"
  | "util"
  | "hook"
  | "component"
  | "store"
  | "god-class"
  | "long-function"
  | "deep-nesting"
  | "circular-dependency";

/**
 * Detect design patterns in code
 */
export function detectPatterns(files: Map<string, ParsedFile>): PatternMatch[] {
  const patterns: PatternMatch[] = [];
  
  for (const [path, parsed] of files) {
    // Check naming conventions
    patterns.push(...detectNamingPatterns(path, parsed));
    
    // Check class patterns
    patterns.push(...detectClassPatterns(path, parsed));
    
    // Check function patterns
    patterns.push(...detectFunctionPatterns(path, parsed));
    
    // Check anti-patterns
    patterns.push(...detectAntiPatterns(path, parsed));
  }
  
  return patterns;
}

function detectNamingPatterns(path: string, parsed: ParsedFile): PatternMatch[] {
  const patterns: PatternMatch[] = [];
  const fileName = path.split("/").pop()?.replace(/\.[^.]+$/, "") || "";
  
  // React hooks
  if (fileName.startsWith("use") || path.includes("/hooks/")) {
    patterns.push({
      type: "hook",
      file: path,
      line: 1,
      name: fileName,
      description: "React hook pattern detected",
      severity: "info",
    });
  }
  
  // React components
  if (path.includes("/components/") || fileName.match(/^[A-Z]/)) {
    const hasJsx = parsed.functions.some((f) => 
      f.name.match(/^[A-Z]/) && path.endsWith(".tsx")
    );
    if (hasJsx) {
      patterns.push({
        type: "component",
        file: path,
        line: 1,
        name: fileName,
        description: "React component detected",
        severity: "info",
      });
    }
  }
  
  // Store patterns (Zustand, Redux)
  if (path.includes("/stores/") || fileName.includes("store")) {
    patterns.push({
      type: "store",
      file: path,
      line: 1,
      name: fileName,
      description: "State store pattern detected",
      severity: "info",
    });
  }
  
  // Service pattern
  if (fileName.endsWith("Service") || fileName.endsWith("service")) {
    patterns.push({
      type: "service",
      file: path,
      line: 1,
      name: fileName,
      description: "Service pattern detected",
      severity: "info",
    });
  }
  
  // Repository pattern
  if (fileName.endsWith("Repository") || fileName.endsWith("repo")) {
    patterns.push({
      type: "repository",
      file: path,
      line: 1,
      name: fileName,
      description: "Repository pattern detected",
      severity: "info",
    });
  }
  
  // Controller pattern
  if (fileName.endsWith("Controller") || path.includes("/controllers/")) {
    patterns.push({
      type: "controller",
      file: path,
      line: 1,
      name: fileName,
      description: "Controller pattern detected",
      severity: "info",
    });
  }
  
  // Utility files
  if (fileName === "utils" || fileName === "helpers" || path.includes("/utils/")) {
    patterns.push({
      type: "util",
      file: path,
      line: 1,
      name: fileName,
      description: "Utility module detected",
      severity: "info",
    });
  }
  
  return patterns;
}

function detectClassPatterns(path: string, parsed: ParsedFile): PatternMatch[] {
  const patterns: PatternMatch[] = [];
  
  for (const cls of parsed.classes) {
    // Singleton pattern
    const hasPrivateConstructor = cls.methods.some((m) => 
      m.name === "constructor" && cls.properties.some((p) => p.isPrivate)
    );
    const hasGetInstance = cls.methods.some((m) => 
      m.name.toLowerCase().includes("instance") && m.name.match(/^get/i)
    );
    
    if (hasPrivateConstructor && hasGetInstance) {
      patterns.push({
        type: "singleton",
        file: path,
        line: cls.startLine,
        name: cls.name,
        description: "Singleton pattern detected",
        severity: "info",
      });
    }
    
    // Factory pattern
    const hasCreate = cls.methods.some((m) => 
      m.name.toLowerCase().startsWith("create")
    );
    if (hasCreate && cls.name.includes("Factory")) {
      patterns.push({
        type: "factory",
        file: path,
        line: cls.startLine,
        name: cls.name,
        description: "Factory pattern detected",
        severity: "info",
      });
    }
  }
  
  return patterns;
}

function detectFunctionPatterns(path: string, parsed: ParsedFile): PatternMatch[] {
  const patterns: PatternMatch[] = [];
  
  for (const func of parsed.functions) {
    // Middleware pattern (Express-style)
    if (func.parameters.length >= 2) {
      const paramNames = func.parameters.map((p) => p.name.toLowerCase());
      if (
        (paramNames.includes("req") && paramNames.includes("res")) ||
        (paramNames.includes("request") && paramNames.includes("response")) ||
        paramNames.includes("next")
      ) {
        patterns.push({
          type: "middleware",
          file: path,
          line: func.startLine,
          name: func.name,
          description: "Middleware pattern detected",
          severity: "info",
        });
      }
    }
    
    // Decorator pattern
    if (func.name.startsWith("with") || func.name.endsWith("Decorator")) {
      patterns.push({
        type: "decorator",
        file: path,
        line: func.startLine,
        name: func.name,
        description: "Decorator/HOC pattern detected",
        severity: "info",
      });
    }
  }
  
  return patterns;
}

function detectAntiPatterns(path: string, parsed: ParsedFile): PatternMatch[] {
  const patterns: PatternMatch[] = [];
  
  // God class (too many methods/properties)
  for (const cls of parsed.classes) {
    if (cls.methods.length > 20 || cls.properties.length > 15) {
      patterns.push({
        type: "god-class",
        file: path,
        line: cls.startLine,
        name: cls.name,
        description: `Class has ${cls.methods.length} methods and ${cls.properties.length} properties - consider splitting`,
        severity: "warning",
      });
    }
  }
  
  // Long functions (> 50 lines)
  for (const func of parsed.functions) {
    const lines = func.endLine - func.startLine;
    if (lines > 50) {
      patterns.push({
        type: "long-function",
        file: path,
        line: func.startLine,
        name: func.name,
        description: `Function has ${lines} lines - consider refactoring`,
        severity: "warning",
      });
    }
    
    // High complexity
    if (func.complexity > 10) {
      patterns.push({
        type: "deep-nesting",
        file: path,
        line: func.startLine,
        name: func.name,
        description: `Cyclomatic complexity of ${func.complexity} - consider simplifying`,
        severity: "warning",
      });
    }
  }
  
  return patterns;
}

/**
 * Detect circular dependencies
 */
export function detectCircularDependencies(
  dependencyGraph: Map<string, { imports: string[]; importedBy: string[] }>
): PatternMatch[] {
  const patterns: PatternMatch[] = [];
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  
  function dfs(path: string, chain: string[]): string[] | null {
    if (recursionStack.has(path)) {
      return [...chain, path];
    }
    if (visited.has(path)) {
      return null;
    }
    
    visited.add(path);
    recursionStack.add(path);
    
    const node = dependencyGraph.get(path);
    if (node) {
      for (const imported of node.imports) {
        const result = dfs(imported, [...chain, path]);
        if (result) return result;
      }
    }
    
    recursionStack.delete(path);
    return null;
  }
  
  for (const path of dependencyGraph.keys()) {
    const cycle = dfs(path, []);
    if (cycle) {
      patterns.push({
        type: "circular-dependency",
        file: path,
        line: 1,
        name: "Circular Import",
        description: `Circular dependency: ${cycle.join(" → ")}`,
        severity: "warning",
      });
      break; // Only report first cycle
    }
  }
  
  return patterns;
}
