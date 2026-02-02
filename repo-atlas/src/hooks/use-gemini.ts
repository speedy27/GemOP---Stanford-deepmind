'use client';

/**
 * Hook for interacting with the Gemini AI API
 */

import { useCallback, useState } from 'react';
import { useUIStore } from '@/stores';
import { GeminiClient, type AnalysisType, type GeminiAnalysisResponse, type RepoFile } from '@/lib/gemini/client';

export function useGemini() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiKey = useUIStore((s) => s.apiKey);

  /**
   * Get or create Gemini client
   */
  const getClient = useCallback(() => {
    if (!apiKey) {
      throw new Error('API key not configured. Please set your Gemini API key.');
    }
    return new GeminiClient(apiKey);
  }, [apiKey]);

  /**
   * Analyze repository with Gemini
   */
  const analyzeWithGemini = useCallback(
    async (
      files: RepoFile[],
      analysisType: AnalysisType
    ): Promise<GeminiAnalysisResponse | null> => {
      if (!apiKey) {
        setError('API key not configured');
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const client = getClient();
        const result = await client.analyzeRepository(files, analysisType);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Gemini analysis failed';
        setError(message);
        console.error('Gemini analysis error:', err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, getClient]
  );

  /**
   * Chat with Gemini about the codebase
   */
  const chatWithGemini = useCallback(
    async (
      message: string,
      context: { files: RepoFile[]; previousMessages?: Array<{ role: string; content: string }> }
    ): Promise<string | null> => {
      if (!apiKey) {
        setError('API key not configured');
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const client = getClient();
        const response = await client.chat(message, context);
        return response;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Chat request failed';
        setError(message);
        console.error('Gemini chat error:', err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, getClient]
  );

  /**
   * Validate API key
   */
  const validateApiKey = useCallback(async (key: string): Promise<boolean> => {
    try {
      const client = new GeminiClient(key);
      return await client.validateKey();
    } catch {
      return false;
    }
  }, []);

  /**
   * Check if API is configured
   */
  const isConfigured = !!apiKey;

  return {
    // State
    isLoading,
    error,
    isConfigured,

    // Actions
    analyzeWithGemini,
    chatWithGemini,
    validateApiKey,
  };
}
