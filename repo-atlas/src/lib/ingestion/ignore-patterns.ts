// Default ignore patterns for common build artifacts and dependencies

export const DEFAULT_IGNORE_PATTERNS = [
  // Package managers
  "node_modules",
  "bower_components",
  "jspm_packages",
  ".pnpm",
  ".yarn",

  // Python
  "__pycache__",
  "*.pyc",
  "*.pyo",
  "*.pyd",
  ".Python",
  "venv",
  ".venv",
  "env",
  ".env",
  "virtualenv",
  ".virtualenv",
  "pip-wheel-metadata",
  "*.egg-info",
  ".eggs",
  "dist",
  "build",
  "develop-eggs",
  "eggs",
  "lib",
  "lib64",
  "parts",
  "sdist",
  "var",
  "wheels",

  // Build outputs
  "dist",
  "build",
  "out",
  "output",
  ".next",
  ".nuxt",
  ".output",
  ".vercel",
  ".netlify",
  ".cache",
  ".parcel-cache",
  ".turbo",

  // IDE and editors
  ".idea",
  ".vscode",
  "*.swp",
  "*.swo",
  "*~",
  ".project",
  ".classpath",
  ".settings",
  "*.sublime-workspace",
  "*.sublime-project",

  // Version control
  ".git",
  ".svn",
  ".hg",
  ".bzr",

  // Testing
  "coverage",
  ".nyc_output",
  "htmlcov",
  ".tox",
  ".nox",
  ".pytest_cache",
  ".hypothesis",

  // Logs
  "*.log",
  "logs",
  "npm-debug.log*",
  "yarn-debug.log*",
  "yarn-error.log*",
  "lerna-debug.log*",

  // OS files
  ".DS_Store",
  "Thumbs.db",
  "Desktop.ini",

  // Temporary files
  "tmp",
  "temp",
  "*.tmp",
  "*.temp",
  "*.bak",

  // Lock files (keep them but maybe filter in some contexts)
  // 'package-lock.json',
  // 'yarn.lock',
  // 'pnpm-lock.yaml',

  // Large binary files
  "*.zip",
  "*.tar",
  "*.tar.gz",
  "*.rar",
  "*.7z",
  "*.jar",
  "*.war",
  "*.ear",
  "*.dll",
  "*.exe",
  "*.so",
  "*.dylib",
  "*.bin",
  "*.obj",
  "*.o",
  "*.a",
  "*.lib",

  // Images and media (optional - may want to keep for some projects)
  // '*.png',
  // '*.jpg',
  // '*.jpeg',
  // '*.gif',
  // '*.svg',
  // '*.ico',
  // '*.mp3',
  // '*.mp4',
  // '*.wav',
  // '*.avi',

  // Compiled files
  "*.class",
  "*.min.js",
  "*.min.css",
  "*.map",
  "*.d.ts.map",

  // Database files
  "*.db",
  "*.sqlite",
  "*.sqlite3",

  // Docker
  ".docker",

  // Terraform
  ".terraform",
  "*.tfstate",
  "*.tfstate.*",

  // Go
  "vendor",

  // Rust
  "target",
  "Cargo.lock",

  // Misc
  ".env.local",
  ".env.*.local",
  "secrets",
  "credentials",
];

// Patterns to always include even if in ignored directories
export const ALWAYS_INCLUDE_PATTERNS = [
  "package.json",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "tsconfig.json",
  "jsconfig.json",
  "pyproject.toml",
  "setup.py",
  "setup.cfg",
  "requirements.txt",
  "Pipfile",
  "Pipfile.lock",
  "go.mod",
  "go.sum",
  "Cargo.toml",
  "pom.xml",
  "build.gradle",
  "build.gradle.kts",
  "settings.gradle",
  "settings.gradle.kts",
  "Dockerfile",
  "docker-compose.yml",
  "docker-compose.yaml",
  ".dockerignore",
  ".gitignore",
  ".eslintrc",
  ".eslintrc.js",
  ".eslintrc.json",
  ".eslintrc.yaml",
  ".prettierrc",
  ".prettierrc.js",
  ".prettierrc.json",
  "Makefile",
  "README.md",
  "README",
  "LICENSE",
  "CHANGELOG.md",
];

// File extensions to include in analysis
export const CODE_FILE_EXTENSIONS = [
  // JavaScript/TypeScript
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".mjs",
  ".cjs",
  ".mts",
  ".cts",

  // Python
  ".py",
  ".pyw",
  ".pyi",

  // Go
  ".go",

  // Rust
  ".rs",

  // Java/Kotlin
  ".java",
  ".kt",
  ".kts",

  // C/C++
  ".c",
  ".h",
  ".cpp",
  ".hpp",
  ".cc",
  ".hh",
  ".cxx",
  ".hxx",

  // C#
  ".cs",

  // Ruby
  ".rb",
  ".rake",

  // PHP
  ".php",

  // Swift
  ".swift",

  // Scala
  ".scala",
  ".sc",

  // Shell
  ".sh",
  ".bash",
  ".zsh",

  // Web
  ".html",
  ".htm",
  ".css",
  ".scss",
  ".sass",
  ".less",
  ".vue",
  ".svelte",

  // Config/Data
  ".json",
  ".yaml",
  ".yml",
  ".toml",
  ".xml",
  ".ini",
  ".cfg",
  ".conf",

  // Markdown/Docs
  ".md",
  ".mdx",
  ".rst",
  ".txt",

  // SQL
  ".sql",

  // GraphQL
  ".graphql",
  ".gql",

  // Protocol Buffers
  ".proto",
];

/**
 * Check if a path should be ignored
 */
export function shouldIgnore(
  path: string,
  customPatterns: string[] = []
): boolean {
  const allPatterns = [...DEFAULT_IGNORE_PATTERNS, ...customPatterns];
  const normalizedPath = path.replace(/\\/g, "/");
  const segments = normalizedPath.split("/");

  for (const pattern of allPatterns) {
    // Check if any segment matches the pattern
    if (segments.some((segment) => matchPattern(segment, pattern))) {
      return true;
    }

    // Check full path match
    if (matchPattern(normalizedPath, pattern)) {
      return true;
    }
  }

  return false;
}

/**
 * Check if a filename should always be included
 */
export function shouldAlwaysInclude(filename: string): boolean {
  const name = filename.split("/").pop() || filename;
  return ALWAYS_INCLUDE_PATTERNS.some(
    (pattern) =>
      name === pattern || name.toLowerCase() === pattern.toLowerCase()
  );
}

/**
 * Check if a file is a code file based on extension
 */
export function isCodeFile(filename: string): boolean {
  const ext = getExtension(filename);
  return CODE_FILE_EXTENSIONS.includes(ext.toLowerCase());
}

/**
 * Get file extension including the dot
 */
export function getExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot === -1 || lastDot === 0) return "";
  return filename.substring(lastDot);
}

/**
 * Simple pattern matching (supports * wildcard)
 */
function matchPattern(text: string, pattern: string): boolean {
  if (pattern.includes("*")) {
    // Convert glob pattern to regex
    const regexPattern = pattern
      .replace(/[.+^${}()|[\]\\]/g, "\\$&") // Escape special chars
      .replace(/\*/g, ".*"); // Convert * to .*
    const regex = new RegExp(`^${regexPattern}$`, "i");
    return regex.test(text);
  }
  return text === pattern || text.toLowerCase() === pattern.toLowerCase();
}

/**
 * Get language from file extension
 */
export function getLanguageFromExtension(extension: string): string | null {
  const ext = extension.toLowerCase();
  const languageMap: Record<string, string> = {
    ".ts": "typescript",
    ".tsx": "typescript",
    ".mts": "typescript",
    ".cts": "typescript",
    ".js": "javascript",
    ".jsx": "javascript",
    ".mjs": "javascript",
    ".cjs": "javascript",
    ".py": "python",
    ".pyw": "python",
    ".pyi": "python",
    ".go": "go",
    ".rs": "rust",
    ".java": "java",
    ".kt": "kotlin",
    ".kts": "kotlin",
    ".c": "c",
    ".h": "c",
    ".cpp": "cpp",
    ".hpp": "cpp",
    ".cc": "cpp",
    ".cxx": "cpp",
    ".cs": "csharp",
    ".rb": "ruby",
    ".rake": "ruby",
    ".php": "php",
    ".swift": "swift",
    ".scala": "scala",
    ".sh": "bash",
    ".bash": "bash",
    ".zsh": "zsh",
    ".html": "html",
    ".htm": "html",
    ".css": "css",
    ".scss": "scss",
    ".sass": "sass",
    ".less": "less",
    ".vue": "vue",
    ".svelte": "svelte",
    ".json": "json",
    ".yaml": "yaml",
    ".yml": "yaml",
    ".toml": "toml",
    ".xml": "xml",
    ".md": "markdown",
    ".mdx": "mdx",
    ".sql": "sql",
    ".graphql": "graphql",
    ".gql": "graphql",
    ".proto": "protobuf",
  };

  return languageMap[ext] || null;
}
