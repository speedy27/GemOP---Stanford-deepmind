'use client';

/**
 * Hook for parsing files using tree-sitter
 */

import { useCallback, useState } from 'react';
import { getLanguageFromExtension, isLanguageSupported, parseCode } from '@/lib/parser/tree-sitter';

export interface RepoFile {
  path: string;
  content: string;
}

export interface CodeSymbol {
  name: string;
  type: 'function' | 'class' | 'variable' | 'interface' | 'type';
  line: number;
}

export interface ParsedFileInfo {
  path: string;
  language: string | null;
  symbols: CodeSymbol[];
  imports: string[];
  exports: string[];
  isSupported: boolean;
}

export function useFileParser() {
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedFiles, setParsedFiles] = useState<Map<string, ParsedFileInfo>>(
    new Map()
  );

  /**
   * Detect language from file path
   */
  const detectLanguage = useCallback((path: string): string | null => {
    const ext = path.split('.').pop() || '';
    return getLanguageFromExtension(ext);
  }, []);

  /**
   * Parse a single file
   */
  const parseFile = useCallback(
    async (file: RepoFile): Promise<ParsedFileInfo> => {
      const ext = file.path.split('.').pop() || '';
      const language = getLanguageFromExtension(ext);
      const supported = language ? isLanguageSupported(language) : false;

      if (!supported || !language) {
        return {
          path: file.path,
          language,
          symbols: [],
          imports: [],
          exports: [],
          isSupported: false,
        };
      }

      try {
        const tree = await parseCode(file.content, language);
        
        // Extract basic symbols from tree
        const symbols: CodeSymbol[] = [];
        const imports: string[] = [];
        const exports: string[] = [];

        // Simple extraction - walk the tree for common node types
        function walkTree(node: { type: string; text: string; startPosition: { row: number }; children: unknown[] }) {
          if (node.type === 'function_declaration' || node.type === 'function_definition') {
            symbols.push({ name: node.text.split('(')[0].split(' ').pop() || '', type: 'function', line: node.startPosition.row });
          }
          if (node.type === 'class_declaration' || node.type === 'class_definition') {
            symbols.push({ name: node.text.split(' ')[1] || '', type: 'class', line: node.startPosition.row });
          }
          if (node.type === 'import_statement') {
            imports.push(node.text);
          }
          if (node.type === 'export_statement') {
            exports.push(node.text);
          }
          for (const child of (node.children || []) as typeof node[]) {
            walkTree(child);
          }
        }
        
        walkTree(tree.rootNode as unknown as Parameters<typeof walkTree>[0]);

        return {
          path: file.path,
          language,
          symbols,
          imports,
          exports,
          isSupported: true,
        };
      } catch (err) {
        console.warn(`Failed to parse ${file.path}:`, err);
        return {
          path: file.path,
          language,
          symbols: [],
          imports: [],
          exports: [],
          isSupported: false,
        };
      }
    },
    []
  );

  /**
   * Parse multiple files
   */
  const parseFiles = useCallback(
    async (files: RepoFile[]): Promise<Map<string, ParsedFileInfo>> => {
      setIsParsing(true);
      setError(null);

      try {
        const results = new Map<string, ParsedFileInfo>();

        // Parse files in batches to avoid blocking
        const batchSize = 10;
        for (let i = 0; i < files.length; i += batchSize) {
          const batch = files.slice(i, i + batchSize);
          const batchResults = await Promise.all(batch.map(parseFile));
          
          for (const result of batchResults) {
            results.set(result.path, result);
          }
        }

        setParsedFiles(results);
        return results;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Parsing failed';
        setError(message);
        throw err;
      } finally {
        setIsParsing(false);
      }
    },
    [parseFile]
  );

  /**
   * Get all symbols from parsed files
   */
  const getAllSymbols = useCallback((): CodeSymbol[] => {
    const symbols: CodeSymbol[] = [];
    for (const info of parsedFiles.values()) {
      symbols.push(...info.symbols);
    }
    return symbols;
  }, [parsedFiles]);

  /**
   * Get all imports from parsed files
   */
  const getAllImports = useCallback((): Map<string, string[]> => {
    const imports = new Map<string, string[]>();
    for (const [path, info] of parsedFiles) {
      imports.set(path, info.imports);
    }
    return imports;
  }, [parsedFiles]);

  /**
   * Get language statistics
   */
  const getLanguageStats = useCallback((): Map<string, number> => {
    const stats = new Map<string, number>();
    for (const info of parsedFiles.values()) {
      if (info.language) {
        const count = stats.get(info.language) || 0;
        stats.set(info.language, count + 1);
      }
    }
    return stats;
  }, [parsedFiles]);

  /**
   * Clear parsed files
   */
  const clearParsedFiles = useCallback(() => {
    setParsedFiles(new Map());
    setError(null);
  }, []);

  return {
    // State
    isParsing,
    error,
    parsedFiles,

    // Actions
    parseFile,
    parseFiles,
    clearParsedFiles,

    // Getters
    getAllSymbols,
    getAllImports,
    getLanguageStats,
  };
}
