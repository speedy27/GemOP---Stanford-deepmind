'use client';

/**
 * Hook for managing code analysis state and operations
 */

import { useCallback, useState } from 'react';
import { useAnalysisStore } from '@/stores';
import { useGemini } from './use-gemini';
import type { OverviewAnalysis } from '@/types/analysis.types';

export interface RepoFile {
  path: string;
  content: string;
}

export type AnalysisType = 
  | 'overview' 
  | 'architecture' 
  | 'modules' 
  | 'critical' 
  | 'security' 
  | 'reading-order';

export interface AnalysisResult {
  type: AnalysisType;
  timestamp: string;
  overview?: OverviewAnalysis;
  metrics?: Record<string, unknown>;
  suggestions?: string[];
}

export function useAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisResult[]>([]);
  
  const { analyzeWithGemini, isLoading: isGeminiLoading } = useGemini();

  const setOverview = useAnalysisStore((s) => s.setOverview);

  /**
   * Run full analysis on repository files
   */
  const runAnalysis = useCallback(
    async (files: RepoFile[], analysisType: AnalysisType = 'overview') => {
      setIsAnalyzing(true);
      setError(null);

      try {
        // Run AI analysis with Gemini
        const aiAnalysis = await analyzeWithGemini(files, analysisType);

        // Combine results
        const result: AnalysisResult = {
          type: analysisType,
          timestamp: new Date().toISOString(),
          overview: aiAnalysis?.overview,
          metrics: {
            fileCount: files.length,
            linesOfCode: files.reduce(
              (acc, f) => acc + f.content.split('\n').length,
              0
            ),
            ...aiAnalysis?.metrics,
          },
          suggestions: aiAnalysis?.suggestions || [],
        };

        setCurrentAnalysis(result);
        setAnalysisHistory(prev => [...prev, result]);

        // Also update the store if it's an overview
        if (aiAnalysis?.overview) {
          setOverview(aiAnalysis.overview);
        }

        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Analysis failed';
        setError(message);
        throw err;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [analyzeWithGemini, setOverview]
  );

  /**
   * Run specific analysis type
   */
  const runSpecificAnalysis = useCallback(
    async (files: RepoFile[], type: AnalysisType) => {
      return runAnalysis(files, type);
    },
    [runAnalysis]
  );

  /**
   * Clear analysis
   */
  const clearAnalysis = useCallback(() => {
    setCurrentAnalysis(null);
    setError(null);
  }, []);

  return {
    // State
    currentAnalysis,
    analysisHistory,
    isAnalyzing: isAnalyzing || isGeminiLoading,
    error,

    // Actions
    runAnalysis,
    runSpecificAnalysis,
    clearAnalysis,
  };
}
