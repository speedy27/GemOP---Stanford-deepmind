/**
 * Code extractors - Extract structured information from parsed code
 */

export { parseFile } from "../tree-sitter/parser";
export type {
  ParsedFile,
  ImportInfo,
  ExportInfo,
  FunctionInfo,
  ClassInfo,
  VariableInfo,
} from "../tree-sitter/parser";

import type { ParsedFile } from "../tree-sitter/parser";

/**
 * Extract dependency graph from parsed files
 */
export interface DependencyNode {
  path: string;
  imports: string[];
  exports: string[];
  importedBy: string[];
}

export function buildDependencyGraph(
  files: Map<string, ParsedFile>
): Map<string, DependencyNode> {
  const graph = new Map<string, DependencyNode>();
  
  // Initialize nodes
  for (const [path, parsed] of files) {
    graph.set(path, {
      path,
      imports: parsed.imports.map((i) => i.source),
      exports: parsed.exports.map((e) => e.name),
      importedBy: [],
    });
  }
  
  // Build reverse dependencies
  for (const [path, parsed] of files) {
    for (const imp of parsed.imports) {
      // Resolve relative imports
      const resolved = resolveImportPath(path, imp.source);
      const target = graph.get(resolved);
      if (target) {
        target.importedBy.push(path);
      }
    }
  }
  
  return graph;
}

/**
 * Resolve relative import path
 */
function resolveImportPath(fromPath: string, importPath: string): string {
  // Skip external packages
  if (!importPath.startsWith(".") && !importPath.startsWith("/")) {
    return importPath;
  }
  
  const fromDir = fromPath.substring(0, fromPath.lastIndexOf("/"));
  const parts = importPath.split("/");
  const fromParts = fromDir.split("/");
  
  for (const part of parts) {
    if (part === ".") {
      continue;
    } else if (part === "..") {
      fromParts.pop();
    } else {
      fromParts.push(part);
    }
  }
  
  let resolved = fromParts.join("/");
  
  // Add extension if missing
  if (!resolved.match(/\.(ts|tsx|js|jsx|py|go|rs|java)$/)) {
    // Try common extensions
    const extensions = [".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"];
    for (const ext of extensions) {
      const candidate = resolved + ext;
      // In real usage, check if file exists
      resolved = candidate;
      break;
    }
  }
  
  return resolved;
}

/**
 * Extract all function calls with their targets
 */
export interface CallInfo {
  caller: {
    file: string;
    function: string;
    line: number;
  };
  callee: string;
  isExternal: boolean;
}

export function extractCallGraph(files: Map<string, ParsedFile>): CallInfo[] {
  const calls: CallInfo[] = [];
  
  for (const [path, parsed] of files) {
    for (const func of parsed.functions) {
      for (const callee of func.calls) {
        calls.push({
          caller: {
            file: path,
            function: func.name,
            line: func.startLine,
          },
          callee,
          isExternal: !isInternalCall(callee, parsed),
        });
      }
    }
    
    for (const cls of parsed.classes) {
      for (const method of cls.methods) {
        for (const callee of method.calls) {
          calls.push({
            caller: {
              file: path,
              function: `${cls.name}.${method.name}`,
              line: method.startLine,
            },
            callee,
            isExternal: !isInternalCall(callee, parsed),
          });
        }
      }
    }
  }
  
  return calls;
}

function isInternalCall(callee: string, file: ParsedFile): boolean {
  // Check if callee is defined in this file
  const functionNames = file.functions.map((f) => f.name);
  const classNames = file.classes.map((c) => c.name);
  const methodNames = file.classes.flatMap((c) => 
    c.methods.map((m) => `${c.name}.${m.name}`)
  );
  
  return [...functionNames, ...classNames, ...methodNames].includes(callee);
}

/**
 * Calculate file metrics
 */
export interface FileMetrics {
  path: string;
  lines: number;
  functions: number;
  classes: number;
  imports: number;
  exports: number;
  avgComplexity: number;
  maxComplexity: number;
}

export function calculateFileMetrics(parsed: ParsedFile): FileMetrics {
  const complexities = parsed.functions.map((f) => f.complexity);
  const avgComplexity = complexities.length > 0
    ? complexities.reduce((a, b) => a + b, 0) / complexities.length
    : 0;
  
  return {
    path: parsed.path,
    lines: parsed.tree.rootNode.endPosition.row + 1,
    functions: parsed.functions.length,
    classes: parsed.classes.length,
    imports: parsed.imports.length,
    exports: parsed.exports.length,
    avgComplexity: Math.round(avgComplexity * 10) / 10,
    maxComplexity: Math.max(...complexities, 0),
  };
}
