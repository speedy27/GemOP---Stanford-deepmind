/**
 * Graph Algorithms
 * 
 * Provides algorithms for analyzing and manipulating code dependency graphs
 */

import type { RepoAtlasNode, RepoAtlasEdge } from '@/types';

// Local type aliases for simplicity
export type GraphNode = RepoAtlasNode;
export type GraphEdge = RepoAtlasEdge;

export interface GraphAnalysis {
  cycles: string[][];
  criticalPaths: string[][];
  clusters: Map<string, string[]>;
  metrics: GraphMetrics;
}

export interface GraphMetrics {
  nodeCount: number;
  edgeCount: number;
  averageDegree: number;
  maxInDegree: number;
  maxOutDegree: number;
  density: number;
  isAcyclic: boolean;
}

/**
 * Detects cycles in the dependency graph using DFS
 */
export function detectCycles(nodes: GraphNode[], edges: GraphEdge[]): string[][] {
  const cycles: string[][] = [];
  const adjacencyList = buildAdjacencyList(nodes, edges);
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const path: string[] = [];

  function dfs(nodeId: string): void {
    visited.add(nodeId);
    recursionStack.add(nodeId);
    path.push(nodeId);

    const neighbors = adjacencyList.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
      } else if (recursionStack.has(neighbor)) {
        // Found a cycle
        const cycleStart = path.indexOf(neighbor);
        const cycle = path.slice(cycleStart);
        cycles.push([...cycle, neighbor]);
      }
    }

    path.pop();
    recursionStack.delete(nodeId);
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      dfs(node.id);
    }
  }

  return cycles;
}

/**
 * Finds critical paths (longest dependency chains)
 */
export function findCriticalPaths(
  nodes: GraphNode[],
  edges: GraphEdge[],
  maxPaths: number = 5
): string[][] {
  const adjacencyList = buildAdjacencyList(nodes, edges);
  const paths: string[][] = [];

  // Find nodes with no incoming edges (entry points)
  const incomingCount = new Map<string, number>();
  nodes.forEach(n => incomingCount.set(n.id, 0));
  edges.forEach(e => {
    const count = incomingCount.get(e.target) || 0;
    incomingCount.set(e.target, count + 1);
  });

  const entryPoints = nodes.filter(n => (incomingCount.get(n.id) || 0) === 0);

  function dfs(nodeId: string, currentPath: string[]): void {
    currentPath.push(nodeId);
    const neighbors = adjacencyList.get(nodeId) || [];

    if (neighbors.length === 0) {
      // Reached a leaf node
      paths.push([...currentPath]);
    } else {
      for (const neighbor of neighbors) {
        if (!currentPath.includes(neighbor)) {
          dfs(neighbor, currentPath);
        }
      }
    }

    currentPath.pop();
  }

  for (const entry of entryPoints) {
    dfs(entry.id, []);
  }

  // Sort by length and return top paths
  return paths
    .sort((a, b) => b.length - a.length)
    .slice(0, maxPaths);
}

/**
 * Clusters nodes using a simple community detection algorithm
 */
export function clusterNodes(
  nodes: GraphNode[],
  edges: GraphEdge[]
): Map<string, string[]> {
  const clusters = new Map<string, string[]>();
  const nodeCluster = new Map<string, string>();
  
  // Initialize each node in its own cluster
  nodes.forEach(node => {
    nodeCluster.set(node.id, node.id);
    clusters.set(node.id, [node.id]);
  });

  // Simple clustering based on connectivity
  // Merge clusters of connected nodes
  for (const edge of edges) {
    const sourceCluster = nodeCluster.get(edge.source);
    const targetCluster = nodeCluster.get(edge.target);

    if (sourceCluster && targetCluster && sourceCluster !== targetCluster) {
      // Merge smaller cluster into larger
      const sourceMembers = clusters.get(sourceCluster) || [];
      const targetMembers = clusters.get(targetCluster) || [];

      if (sourceMembers.length >= targetMembers.length) {
        // Merge target into source
        for (const member of targetMembers) {
          nodeCluster.set(member, sourceCluster);
          sourceMembers.push(member);
        }
        clusters.delete(targetCluster);
      } else {
        // Merge source into target
        for (const member of sourceMembers) {
          nodeCluster.set(member, targetCluster);
          targetMembers.push(member);
        }
        clusters.delete(sourceCluster);
      }
    }
  }

  return clusters;
}

/**
 * Calculates graph metrics
 */
export function calculateMetrics(nodes: GraphNode[], edges: GraphEdge[]): GraphMetrics {
  const nodeCount = nodes.length;
  const edgeCount = edges.length;

  // Calculate in-degree and out-degree for each node
  const inDegree = new Map<string, number>();
  const outDegree = new Map<string, number>();

  nodes.forEach(n => {
    inDegree.set(n.id, 0);
    outDegree.set(n.id, 0);
  });

  edges.forEach(e => {
    outDegree.set(e.source, (outDegree.get(e.source) || 0) + 1);
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
  });

  const maxInDegree = Math.max(...Array.from(inDegree.values()));
  const maxOutDegree = Math.max(...Array.from(outDegree.values()));

  // Average degree
  const totalDegree = edges.length * 2;
  const averageDegree = nodeCount > 0 ? totalDegree / nodeCount : 0;

  // Graph density
  const maxPossibleEdges = nodeCount * (nodeCount - 1);
  const density = maxPossibleEdges > 0 ? edgeCount / maxPossibleEdges : 0;

  // Check for cycles
  const cycles = detectCycles(nodes, edges);
  const isAcyclic = cycles.length === 0;

  return {
    nodeCount,
    edgeCount,
    averageDegree,
    maxInDegree,
    maxOutDegree,
    density,
    isAcyclic,
  };
}

/**
 * Performs topological sort (for acyclic graphs)
 */
export function topologicalSort(nodes: GraphNode[], edges: GraphEdge[]): string[] | null {
  const inDegree = new Map<string, number>();
  const adjacencyList = buildAdjacencyList(nodes, edges);

  // Initialize in-degrees
  nodes.forEach(n => inDegree.set(n.id, 0));
  edges.forEach(e => {
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
  });

  // Find nodes with no incoming edges
  const queue: string[] = [];
  nodes.forEach(n => {
    if ((inDegree.get(n.id) || 0) === 0) {
      queue.push(n.id);
    }
  });

  const result: string[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;
    result.push(node);

    const neighbors = adjacencyList.get(node) || [];
    for (const neighbor of neighbors) {
      const newDegree = (inDegree.get(neighbor) || 0) - 1;
      inDegree.set(neighbor, newDegree);
      if (newDegree === 0) {
        queue.push(neighbor);
      }
    }
  }

  // If result doesn't contain all nodes, there's a cycle
  return result.length === nodes.length ? result : null;
}

/**
 * Suggests a reading order based on dependencies
 */
export function suggestReadingOrder(nodes: GraphNode[], edges: GraphEdge[]): string[] {
  // Try topological sort first
  const sorted = topologicalSort(nodes, edges);
  if (sorted) {
    return sorted;
  }

  // If there are cycles, use a heuristic approach
  // Prioritize nodes with fewer dependencies
  const inDegree = new Map<string, number>();
  nodes.forEach(n => inDegree.set(n.id, 0));
  edges.forEach(e => {
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
  });

  return [...nodes]
    .sort((a, b) => (inDegree.get(a.id) || 0) - (inDegree.get(b.id) || 0))
    .map(n => n.id);
}

/**
 * Finds nodes that are most depended upon (high in-degree)
 */
export function findCriticalNodes(nodes: GraphNode[], edges: GraphEdge[]): string[] {
  const inDegree = new Map<string, number>();
  nodes.forEach(n => inDegree.set(n.id, 0));
  edges.forEach(e => {
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
  });

  const avgInDegree = edges.length / nodes.length;
  const threshold = avgInDegree * 2; // Nodes with 2x average are considered critical

  return nodes
    .filter(n => (inDegree.get(n.id) || 0) >= threshold)
    .sort((a, b) => (inDegree.get(b.id) || 0) - (inDegree.get(a.id) || 0))
    .map(n => n.id);
}

/**
 * Helper: Build adjacency list from edges
 */
function buildAdjacencyList(
  nodes: GraphNode[],
  edges: GraphEdge[]
): Map<string, string[]> {
  const adjacencyList = new Map<string, string[]>();
  
  nodes.forEach(n => adjacencyList.set(n.id, []));
  edges.forEach(e => {
    const list = adjacencyList.get(e.source);
    if (list) {
      list.push(e.target);
    }
  });

  return adjacencyList;
}

/**
 * Full graph analysis
 */
export function analyzeGraph(nodes: GraphNode[], edges: GraphEdge[]): GraphAnalysis {
  return {
    cycles: detectCycles(nodes, edges),
    criticalPaths: findCriticalPaths(nodes, edges),
    clusters: clusterNodes(nodes, edges),
    metrics: calculateMetrics(nodes, edges),
  };
}
