// Gemini API types

export interface GeminiConfig {
  apiKey: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

export interface GeminiMessage {
  role: "user" | "model";
  content: string;
}

export interface GeminiToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface GeminiToolResult {
  name: string;
  result: unknown;
}

// Q&A types
export interface QAContext {
  scope: "repo" | "module" | "file" | "function";
  scopePath?: string;
  history: GeminiMessage[];
}

export interface QAQuestion {
  question: string;
  context: QAContext;
}

export interface QAResponse {
  answer: string;
  evidence: QAEvidence[];
  confidence: "high" | "medium" | "low";
  toolsUsed?: string[];
}

export interface QAEvidence {
  file: string;
  line?: number;
  excerpt: string;
  relevance: string;
}

// Tool definitions for function calling
export interface ToolDefinition {
  name: string;
  description: string;
  parameters: ToolParameter[];
}

export interface ToolParameter {
  name: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  description: string;
  required: boolean;
  enum?: string[];
}

// Streaming types
export interface StreamChunk {
  type: "text" | "tool_call" | "tool_result" | "done" | "error";
  content?: string;
  toolCall?: GeminiToolCall;
  toolResult?: GeminiToolResult;
  error?: string;
}

export type StreamCallback = (chunk: StreamChunk) => void;
