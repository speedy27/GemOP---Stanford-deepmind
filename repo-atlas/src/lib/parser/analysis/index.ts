/**
 * Code analysis algorithms
 */

export { detectPatterns, detectCircularDependencies } from "./patterns";
export type { PatternMatch, PatternType } from "./patterns";

import type { ParsedFile, FileMetrics } from "../extractors";
import { calculateFileMetrics, buildDependencyGraph } from "../extractors";

/**
 * Identify critical files based on various metrics
 */
export interface CriticalityScore {
  path: string;
  score: number;
  factors: {
    imports: number;      // How many files import this
    exports: number;      // How many things it exports
    complexity: number;   // Code complexity
    size: number;         // Lines of code
    centrality: number;   // Graph centrality
  };
  reasons: string[];
}

export function calculateCriticality(
  files: Map<string, ParsedFile>
): CriticalityScore[] {
  const scores: CriticalityScore[] = [];
  const dependencyGraph = buildDependencyGraph(files);
  
  // Calculate PageRank-like centrality
  const centrality = calculateCentrality(dependencyGraph);
  
  for (const [path, parsed] of files) {
    const metrics = calculateFileMetrics(parsed);
    const node = dependencyGraph.get(path);
    
    const factors = {
      imports: Math.min((node?.importedBy.length || 0) * 10, 40),
      exports: Math.min(metrics.exports * 5, 20),
      complexity: Math.min(metrics.maxComplexity * 2, 20),
      size: Math.min(Math.floor(metrics.lines / 50), 10),
      centrality: Math.round((centrality.get(path) || 0) * 100),
    };
    
    const score = Object.values(factors).reduce((a, b) => a + b, 0);
    
    const reasons: string[] = [];
    if (factors.imports > 20) {
      reasons.push(`Imported by ${node?.importedBy.length} files`);
    }
    if (factors.exports > 10) {
      reasons.push(`Exports ${metrics.exports} symbols`);
    }
    if (factors.complexity > 10) {
      reasons.push(`High complexity (${metrics.maxComplexity})`);
    }
    if (factors.centrality > 50) {
      reasons.push("Central to dependency graph");
    }
    
    scores.push({
      path,
      score,
      factors,
      reasons,
    });
  }
  
  return scores.sort((a, b) => b.score - a.score);
}

/**
 * Simple PageRank-inspired centrality calculation
 */
function calculateCentrality(
  graph: Map<string, { imports: string[]; importedBy: string[] }>
): Map<string, number> {
  const scores = new Map<string, number>();
  const damping = 0.85;
  const iterations = 20;
  
  // Initialize scores
  for (const path of graph.keys()) {
    scores.set(path, 1 / graph.size);
  }
  
  // Iterate
  for (let i = 0; i < iterations; i++) {
    const newScores = new Map<string, number>();
    
    for (const [path, node] of graph) {
      let score = (1 - damping) / graph.size;
      
      for (const importer of node.importedBy) {
        const importerNode = graph.get(importer);
        if (importerNode && importerNode.imports.length > 0) {
          score += damping * (scores.get(importer) || 0) / importerNode.imports.length;
        }
      }
      
      newScores.set(path, score);
    }
    
    // Normalize
    const total = Array.from(newScores.values()).reduce((a, b) => a + b, 0);
    for (const [path, score] of newScores) {
      newScores.set(path, score / total);
    }
    
    scores.clear();
    for (const [path, score] of newScores) {
      scores.set(path, score);
    }
  }
  
  return scores;
}

/**
 * Generate recommended reading order based on dependencies
 */
export interface ReadingOrderEntry {
  order: number;
  path: string;
  reason: string;
  prerequisites: string[];
}

export function calculateReadingOrder(
  files: Map<string, ParsedFile>,
  entryPoints: string[] = []
): ReadingOrderEntry[] {
  const dependencyGraph = buildDependencyGraph(files);
  const visited = new Set<string>();
  const order: ReadingOrderEntry[] = [];
  
  // Start with config files
  const configFiles = Array.from(files.keys()).filter((p) =>
    p.match(/package\.json|tsconfig|\.config\.|setup/i)
  );
  
  for (const path of configFiles) {
    if (!visited.has(path)) {
      visited.add(path);
      order.push({
        order: order.length + 1,
        path,
        reason: "Configuration file - understand project setup",
        prerequisites: [],
      });
    }
  }
  
  // Then entry points
  const entries = entryPoints.length > 0
    ? entryPoints
    : Array.from(files.keys()).filter((p) =>
        p.match(/index\.(ts|js)|main\.(ts|js)|app\.(ts|js)|page\.tsx/i)
      );
  
  for (const path of entries) {
    if (!visited.has(path) && files.has(path)) {
      addWithDependencies(path);
    }
  }
  
  // Add remaining files by criticality
  const remaining = Array.from(files.keys()).filter((p) => !visited.has(p));
  for (const path of remaining) {
    addWithDependencies(path);
  }
  
  function addWithDependencies(path: string) {
    if (visited.has(path)) return;
    
    const node = dependencyGraph.get(path);
    const prerequisites: string[] = [];
    
    // Add dependencies first
    if (node) {
      for (const dep of node.imports) {
        if (files.has(dep) && !visited.has(dep)) {
          addWithDependencies(dep);
          prerequisites.push(dep);
        }
      }
    }
    
    visited.add(path);
    
    const parsed = files.get(path);
    let reason = "Part of codebase";
    
    if (path.match(/index\.(ts|js)/)) {
      reason = "Module entry point";
    } else if (node && node.importedBy.length > 3) {
      reason = `Widely used (imported by ${node.importedBy.length} files)`;
    } else if (parsed && parsed.exports.length > 5) {
      reason = "Major export source";
    }
    
    order.push({
      order: order.length + 1,
      path,
      reason,
      prerequisites,
    });
  }
  
  return order;
}

/**
 * Aggregate file metrics for summary
 */
export interface CodebaseSummary {
  totalFiles: number;
  totalLines: number;
  totalFunctions: number;
  totalClasses: number;
  avgComplexity: number;
  languageBreakdown: Map<string, number>;
  topComplexFunctions: Array<{
    file: string;
    name: string;
    complexity: number;
  }>;
}

export function summarizeCodebase(files: Map<string, ParsedFile>): CodebaseSummary {
  let totalLines = 0;
  let totalFunctions = 0;
  let totalClasses = 0;
  let totalComplexity = 0;
  const languageBreakdown = new Map<string, number>();
  const allFunctions: Array<{ file: string; name: string; complexity: number }> = [];
  
  for (const [path, parsed] of files) {
    const metrics = calculateFileMetrics(parsed);
    
    totalLines += metrics.lines;
    totalFunctions += metrics.functions;
    totalClasses += metrics.classes;
    
    // Language breakdown
    const lang = parsed.language;
    languageBreakdown.set(lang, (languageBreakdown.get(lang) || 0) + 1);
    
    // Track functions
    for (const func of parsed.functions) {
      totalComplexity += func.complexity;
      allFunctions.push({
        file: path,
        name: func.name,
        complexity: func.complexity,
      });
    }
  }
  
  return {
    totalFiles: files.size,
    totalLines,
    totalFunctions,
    totalClasses,
    avgComplexity: totalFunctions > 0 ? totalComplexity / totalFunctions : 0,
    languageBreakdown,
    topComplexFunctions: allFunctions
      .sort((a, b) => b.complexity - a.complexity)
      .slice(0, 10),
  };
}
