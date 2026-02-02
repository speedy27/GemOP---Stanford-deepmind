import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import { buildOverviewPrompt } from "./prompts/overview.prompt";
import type { OverviewAnalysis } from "@/types/analysis.types";

export interface GeminiClientConfig {
  apiKey: string;
  model?: string;
}

export interface RepoFile {
  path: string;
  content: string;
}

export type AnalysisType = 
  | "overview" 
  | "architecture" 
  | "modules" 
  | "critical" 
  | "security" 
  | "reading-order";

export interface GeminiAnalysisResponse {
  overview?: OverviewAnalysis;
  metrics?: Record<string, unknown>;
  suggestions?: string[];
}

export class GeminiClient {
  private client: GoogleGenerativeAI;
  private model: GenerativeModel;
  private modelName: string;
  private apiKey: string;

  constructor(apiKeyOrConfig: string | GeminiClientConfig) {
    const config = typeof apiKeyOrConfig === 'string' 
      ? { apiKey: apiKeyOrConfig } 
      : apiKeyOrConfig;
    
    this.apiKey = config.apiKey;
    this.client = new GoogleGenerativeAI(config.apiKey);
    this.modelName = config.model || "gemini-2.0-flash";
    this.model = this.client.getGenerativeModel({
      model: this.modelName,
    });
  }

  /**
   * Validate the API key by making a simple request
   */
  async validateKey(): Promise<boolean> {
    try {
      const result = await this.model.generateContent("Say 'ok' if you can read this.");
      return !!result.response.text();
    } catch (error) {
      console.error("API key validation failed:", error);
      return false;
    }
  }

  /**
   * Analyze a repository based on analysis type
   */
  async analyzeRepository(
    files: RepoFile[],
    analysisType: AnalysisType = "overview"
  ): Promise<GeminiAnalysisResponse> {
    // Build file tree
    const fileTree = files.map(f => f.path).sort().join('\n');

    // Separate config files and source files
    const configExtensions = ['.json', '.yaml', '.yml', '.toml', '.xml', '.config.js', '.config.ts'];
    const configFiles = files.filter(f => 
      configExtensions.some(ext => f.path.endsWith(ext)) ||
      f.path.includes('config') ||
      f.path === 'package.json' ||
      f.path === 'tsconfig.json'
    );

    const sourceFiles = files.filter(f => 
      !configFiles.includes(f) &&
      (f.path.endsWith('.ts') || f.path.endsWith('.tsx') || 
       f.path.endsWith('.js') || f.path.endsWith('.jsx') ||
       f.path.endsWith('.py') || f.path.endsWith('.rs') ||
       f.path.endsWith('.go') || f.path.endsWith('.java'))
    );

    // Take a sample of key files (entry points, index files, etc.)
    const keyFiles = sourceFiles
      .filter(f => 
        f.path.includes('index') || 
        f.path.includes('main') || 
        f.path.includes('app') ||
        f.path.includes('page')
      )
      .slice(0, 10);

    // If no key files found, take first 10 source files
    const filesToAnalyze = keyFiles.length > 0 ? keyFiles : sourceFiles.slice(0, 10);

    switch (analysisType) {
      case "overview":
        return this.analyzeOverview(fileTree, filesToAnalyze, configFiles);
      case "architecture":
        return this.analyzeArchitecture(fileTree, filesToAnalyze, configFiles);
      case "modules":
        return this.analyzeModules(fileTree, filesToAnalyze);
      case "critical":
        return this.analyzeCriticalCode(fileTree, filesToAnalyze);
      case "security":
        return this.analyzeSecurity(fileTree, filesToAnalyze);
      case "reading-order":
        return this.analyzeReadingOrder(fileTree, filesToAnalyze, configFiles);
      default:
        return this.analyzeOverview(fileTree, filesToAnalyze, configFiles);
    }
  }

  /**
   * Analyze repository overview
   */
  private async analyzeOverview(
    fileTree: string,
    keyFiles: RepoFile[],
    configFiles: RepoFile[]
  ): Promise<GeminiAnalysisResponse> {
    const prompt = buildOverviewPrompt(fileTree, keyFiles, configFiles);
    
    try {
      const result = await this.generateJSON<OverviewAnalysis>(prompt);
      return {
        overview: result,
        suggestions: result.readingRecommendations?.map(r => `${r.file}: ${r.reason}`) || [],
      };
    } catch (error) {
      console.error("Overview analysis failed:", error);
      // Return a basic response from text generation
      const textResult = await this.generate(prompt);
      return {
        overview: {
          summary: textResult.slice(0, 500),
          stack: { primaryLanguages: [], frameworks: [] },
          entryPoints: [],
          criticalPaths: [],
          readingRecommendations: [],
          confidence: "low",
          limitations: ["Failed to parse structured response"],
        },
        suggestions: [],
      };
    }
  }

  /**
   * Analyze architecture
   */
  private async analyzeArchitecture(
    fileTree: string,
    keyFiles: RepoFile[],
    configFiles: RepoFile[]
  ): Promise<GeminiAnalysisResponse> {
    const filesContent = keyFiles
      .map(f => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 1000)}\n\`\`\``)
      .join('\n\n');

    const prompt = `You are an expert software architect. Analyze this codebase architecture.

## FILE TREE
\`\`\`
${fileTree}
\`\`\`

## KEY FILES
${filesContent}

## OUTPUT (JSON)
Provide a JSON response with:
{
  "layers": [{ "name": "string", "description": "string", "files": ["string"] }],
  "patterns": [{ "name": "string", "description": "string", "evidence": ["string"] }],
  "dependencies": [{ "from": "string", "to": "string", "type": "string" }],
  "suggestions": ["string"]
}`;

    try {
      const result = await this.generateJSON<{
        layers: Array<{ name: string; description: string; files: string[] }>;
        patterns: Array<{ name: string; description: string; evidence: string[] }>;
        dependencies: Array<{ from: string; to: string; type: string }>;
        suggestions: string[];
      }>(prompt);

      return {
        overview: {
          summary: `Architecture with ${result.layers?.length || 0} layers and ${result.patterns?.length || 0} patterns detected.`,
          stack: { primaryLanguages: [], frameworks: [] },
          entryPoints: [],
          criticalPaths: [],
          readingRecommendations: [],
          confidence: "medium",
          limitations: [],
        },
        metrics: { layers: result.layers, patterns: result.patterns, dependencies: result.dependencies },
        suggestions: result.suggestions || [],
      };
    } catch {
      return { suggestions: ["Architecture analysis failed"] };
    }
  }

  /**
   * Analyze modules
   */
  private async analyzeModules(fileTree: string, keyFiles: RepoFile[]): Promise<GeminiAnalysisResponse> {
    const filesContent = keyFiles
      .map(f => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 800)}\n\`\`\``)
      .join('\n\n');

    const prompt = `Analyze the module structure of this codebase.

## FILE TREE
\`\`\`
${fileTree}
\`\`\`

## KEY FILES
${filesContent}

## OUTPUT (JSON)
{
  "modules": [{
    "name": "string",
    "path": "string",
    "description": "string",
    "responsibilities": ["string"],
    "exports": ["string"],
    "dependencies": ["string"]
  }],
  "suggestions": ["string"]
}`;

    try {
      const result = await this.generateJSON<{
        modules: Array<{
          name: string;
          path: string;
          description: string;
          responsibilities: string[];
          exports: string[];
          dependencies: string[];
        }>;
        suggestions: string[];
      }>(prompt);

      return {
        overview: {
          summary: `Found ${result.modules?.length || 0} modules in the codebase.`,
          stack: { primaryLanguages: [], frameworks: [] },
          entryPoints: [],
          criticalPaths: [],
          readingRecommendations: [],
          confidence: "medium",
          limitations: [],
        },
        metrics: { modules: result.modules },
        suggestions: result.suggestions || [],
      };
    } catch {
      return { suggestions: ["Module analysis failed"] };
    }
  }

  /**
   * Analyze critical code paths
   */
  private async analyzeCriticalCode(fileTree: string, keyFiles: RepoFile[]): Promise<GeminiAnalysisResponse> {
    const filesContent = keyFiles
      .map(f => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 800)}\n\`\`\``)
      .join('\n\n');

    const prompt = `Identify critical code paths and important functions in this codebase.

## FILE TREE
\`\`\`
${fileTree}
\`\`\`

## KEY FILES
${filesContent}

## OUTPUT (JSON)
{
  "criticalFiles": [{
    "path": "string",
    "importance": "high|medium|low",
    "reason": "string"
  }],
  "criticalFunctions": [{
    "name": "string",
    "file": "string",
    "importance": "high|medium|low",
    "reason": "string"
  }],
  "callPaths": [{
    "name": "string",
    "description": "string",
    "steps": ["string"]
  }],
  "suggestions": ["string"]
}`;

    try {
      const result = await this.generateJSON<{
        criticalFiles: Array<{ path: string; importance: string; reason: string }>;
        criticalFunctions: Array<{ name: string; file: string; importance: string; reason: string }>;
        callPaths: Array<{ name: string; description: string; steps: string[] }>;
        suggestions: string[];
      }>(prompt);

      return {
        overview: {
          summary: `Found ${result.criticalFiles?.length || 0} critical files and ${result.criticalFunctions?.length || 0} critical functions.`,
          stack: { primaryLanguages: [], frameworks: [] },
          entryPoints: [],
          criticalPaths: result.callPaths?.map(cp => ({
            name: cp.name,
            description: cp.description,
            files: cp.steps,
          })) || [],
          readingRecommendations: [],
          confidence: "medium",
          limitations: [],
        },
        metrics: { criticalFiles: result.criticalFiles, criticalFunctions: result.criticalFunctions },
        suggestions: result.suggestions || [],
      };
    } catch {
      return { suggestions: ["Critical code analysis failed"] };
    }
  }

  /**
   * Analyze security
   */
  private async analyzeSecurity(fileTree: string, keyFiles: RepoFile[]): Promise<GeminiAnalysisResponse> {
    const filesContent = keyFiles
      .map(f => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 800)}\n\`\`\``)
      .join('\n\n');

    const prompt = `Perform a security analysis of this codebase. Look for potential vulnerabilities.

## FILE TREE
\`\`\`
${fileTree}
\`\`\`

## KEY FILES
${filesContent}

## OUTPUT (JSON)
{
  "vulnerabilities": [{
    "type": "string",
    "severity": "critical|high|medium|low",
    "file": "string",
    "line": number,
    "description": "string",
    "recommendation": "string"
  }],
  "securityPatterns": [{
    "name": "string",
    "status": "good|needs-improvement|missing",
    "description": "string"
  }],
  "suggestions": ["string"]
}`;

    try {
      const result = await this.generateJSON<{
        vulnerabilities: Array<{
          type: string;
          severity: string;
          file: string;
          line: number;
          description: string;
          recommendation: string;
        }>;
        securityPatterns: Array<{ name: string; status: string; description: string }>;
        suggestions: string[];
      }>(prompt);

      return {
        overview: {
          summary: `Security analysis found ${result.vulnerabilities?.length || 0} potential issues.`,
          stack: { primaryLanguages: [], frameworks: [] },
          entryPoints: [],
          criticalPaths: [],
          readingRecommendations: [],
          confidence: "medium",
          limitations: ["Static analysis only - runtime vulnerabilities not detected"],
        },
        metrics: { vulnerabilities: result.vulnerabilities, securityPatterns: result.securityPatterns },
        suggestions: result.suggestions || [],
      };
    } catch {
      return { suggestions: ["Security analysis failed"] };
    }
  }

  /**
   * Analyze reading order
   */
  private async analyzeReadingOrder(
    fileTree: string,
    keyFiles: RepoFile[],
    configFiles: RepoFile[]
  ): Promise<GeminiAnalysisResponse> {
    const filesContent = keyFiles
      .map(f => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 500)}\n\`\`\``)
      .join('\n\n');

    const prompt = `Suggest an optimal reading order for a new developer to understand this codebase.

## FILE TREE
\`\`\`
${fileTree}
\`\`\`

## KEY FILES
${filesContent}

## OUTPUT (JSON)
{
  "readingOrder": [{
    "step": number,
    "file": "string",
    "reason": "string",
    "timeEstimate": "string"
  }],
  "concepts": [{
    "name": "string",
    "files": ["string"],
    "description": "string"
  }],
  "suggestions": ["string"]
}`;

    try {
      const result = await this.generateJSON<{
        readingOrder: Array<{ step: number; file: string; reason: string; timeEstimate: string }>;
        concepts: Array<{ name: string; files: string[]; description: string }>;
        suggestions: string[];
      }>(prompt);

      return {
        overview: {
          summary: `Recommended reading order with ${result.readingOrder?.length || 0} steps.`,
          stack: { primaryLanguages: [], frameworks: [] },
          entryPoints: [],
          criticalPaths: [],
          readingRecommendations: result.readingOrder?.map(r => ({
            file: r.file,
            reason: r.reason,
            priority: r.step,
          })) || [],
          confidence: "medium",
          limitations: [],
        },
        metrics: { readingOrder: result.readingOrder, concepts: result.concepts },
        suggestions: result.suggestions || [],
      };
    } catch {
      return { suggestions: ["Reading order analysis failed"] };
    }
  }

  /**
   * Chat with codebase context
   */
  async chat(
    message: string,
    context: { files: RepoFile[]; previousMessages?: Array<{ role: string; content: string }> }
  ): Promise<string> {
    const fileContext = context.files
      .slice(0, 5)
      .map(f => `### ${f.path}\n\`\`\`\n${f.content.slice(0, 1000)}\n\`\`\``)
      .join('\n\n');

    const systemPrompt = `You are a helpful coding assistant analyzing a repository. Answer questions about the codebase.

## CODEBASE CONTEXT
${fileContext}

## USER QUESTION
${message}`;

    if (context.previousMessages && context.previousMessages.length > 0) {
      const messages = context.previousMessages.map(m => ({
        role: m.role as "user" | "model",
        content: m.content,
      }));
      return this.chatWithHistory(messages, systemPrompt);
    }

    return this.generate(systemPrompt);
  }

  /**
   * Generate content with JSON output
   */
  async generateJSON<T>(prompt: string, context?: string): Promise<T> {
    const fullPrompt = context
      ? `${prompt}\n\n---\n\nContext:\n${context}\n\n---\n\nIMPORTANT: Respond with valid JSON only. No markdown, no code blocks, just raw JSON.`
      : `${prompt}\n\n---\n\nIMPORTANT: Respond with valid JSON only. No markdown, no code blocks, just raw JSON.`;

    const model = this.client.getGenerativeModel({
      model: this.modelName,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent(fullPrompt);
    const response = result.response;
    const text = response.text();

    try {
      return JSON.parse(text) as T;
    } catch (error) {
      console.error("Failed to parse JSON response:", text);
      throw new Error("Invalid JSON response from Gemini");
    }
  }

  /**
   * Generate plain text content
   */
  async generate(prompt: string, context?: string): Promise<string> {
    const fullPrompt = context ? `${prompt}\n\n---\n\nContext:\n${context}` : prompt;
    const result = await this.model.generateContent(fullPrompt);
    return result.response.text();
  }

  /**
   * Stream content generation
   */
  async *generateStream(
    prompt: string,
    context?: string
  ): AsyncGenerator<string, void, unknown> {
    const fullPrompt = context ? `${prompt}\n\n---\n\nContext:\n${context}` : prompt;
    const result = await this.model.generateContentStream(fullPrompt);

    for await (const chunk of result.stream) {
      yield chunk.text();
    }
  }

  /**
   * Chat with history
   */
  async chatWithHistory(
    messages: Array<{ role: "user" | "model"; content: string }>,
    newMessage: string
  ): Promise<string> {
    const chat = this.model.startChat({
      history: messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      })),
    });

    const result = await chat.sendMessage(newMessage);
    return result.response.text();
  }
}

// Singleton instance (created when API key is set)
let clientInstance: GeminiClient | null = null;

export function initGeminiClient(apiKey: string): GeminiClient {
  clientInstance = new GeminiClient(apiKey);
  return clientInstance;
}

export function getGeminiClient(): GeminiClient | null {
  return clientInstance;
}
