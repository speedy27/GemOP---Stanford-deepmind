import Parser from "web-tree-sitter";

// Supported languages and their WASM file paths
export const SUPPORTED_LANGUAGES = {
  typescript: "tree-sitter-typescript.wasm",
  tsx: "tree-sitter-tsx.wasm",
  javascript: "tree-sitter-javascript.wasm",
  python: "tree-sitter-python.wasm",
  go: "tree-sitter-go.wasm",
  rust: "tree-sitter-rust.wasm",
  java: "tree-sitter-java.wasm",
  c: "tree-sitter-c.wasm",
  cpp: "tree-sitter-cpp.wasm",
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

// Cache for loaded parsers
const parserCache = new Map<SupportedLanguage, Parser>();
let initialized = false;

/**
 * Initialize Tree-sitter WASM runtime
 */
export async function initTreeSitter(): Promise<void> {
  if (initialized) return;
  
  await Parser.init({
    locateFile: (scriptName: string) => {
      // In browser, load from /wasm/ folder
      return `/wasm/${scriptName}`;
    },
  });
  
  initialized = true;
}

/**
 * Get or create a parser for a specific language
 */
export async function getParser(language: SupportedLanguage): Promise<Parser> {
  await initTreeSitter();
  
  const cached = parserCache.get(language);
  if (cached) return cached;
  
  const parser = new Parser();
  const wasmPath = `/wasm/${SUPPORTED_LANGUAGES[language]}`;
  
  try {
    const lang = await Parser.Language.load(wasmPath);
    parser.setLanguage(lang);
    parserCache.set(language, parser);
    return parser;
  } catch (error) {
    console.error(`Failed to load language ${language}:`, error);
    throw new Error(`Language ${language} not available. Make sure WASM file exists at ${wasmPath}`);
  }
}

/**
 * Parse source code and return the syntax tree
 */
export async function parseCode(
  code: string,
  language: SupportedLanguage
): Promise<Parser.Tree> {
  const parser = await getParser(language);
  return parser.parse(code);
}

/**
 * Get language from file extension
 */
export function getLanguageFromExtension(extension: string): SupportedLanguage | null {
  const ext = extension.toLowerCase().replace(/^\./, "");
  
  const mapping: Record<string, SupportedLanguage> = {
    ts: "typescript",
    tsx: "tsx",
    js: "javascript",
    jsx: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    py: "python",
    go: "go",
    rs: "rust",
    java: "java",
    c: "c",
    h: "c",
    cpp: "cpp",
    cc: "cpp",
    cxx: "cpp",
    hpp: "cpp",
  };
  
  return mapping[ext] || null;
}

/**
 * Check if a language is supported
 */
export function isLanguageSupported(language: string): language is SupportedLanguage {
  return language in SUPPORTED_LANGUAGES;
}

// Re-export Parser types
export type { Parser };
export type SyntaxNode = Parser.SyntaxNode;
export type Tree = Parser.Tree;
