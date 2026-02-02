// File and repository data types

export interface FileData {
  path: string;
  name: string;
  content: string;
  size: number;
  language: string | null;
  extension: string;
}

export interface TreeNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: TreeNode[];
  data?: FileData;
}

export interface RepoMetadata {
  name: string;
  totalFiles: number;
  totalSize: number;
  languages: LanguageStats[];
  frameworks: FrameworkInfo[];
  configFiles: ConfigFile[];
}

export interface LanguageStats {
  name: string;
  fileCount: number;
  lineCount: number;
  percentage: number;
}

export interface FrameworkInfo {
  name: string;
  category: "frontend" | "backend" | "testing" | "build" | "database" | "other";
  configFile: string;
  version?: string;
}

export interface ConfigFile {
  path: string;
  type: ConfigFileType;
}

export type ConfigFileType =
  | "package.json"
  | "tsconfig.json"
  | "pyproject.toml"
  | "go.mod"
  | "Cargo.toml"
  | "pom.xml"
  | "build.gradle"
  | "Dockerfile"
  | "docker-compose.yml"
  | ".env"
  | ".env.example"
  | "Makefile"
  | "other";
