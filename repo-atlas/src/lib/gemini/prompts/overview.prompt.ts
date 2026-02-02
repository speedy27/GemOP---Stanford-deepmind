export function buildOverviewPrompt(
  fileTree: string,
  keyFiles: Array<{ path: string; content: string }>,
  configFiles: Array<{ path: string; content: string }>
): string {
  const keyFilesContent = keyFiles
    .map((f) => `### ${f.path}\n\`\`\`\n${truncate(f.content, 500)}\n\`\`\``)
    .join("\n\n");

  const configContent = configFiles
    .map((f) => `### ${f.path}\n\`\`\`\n${truncate(f.content, 1000)}\n\`\`\``)
    .join("\n\n");

  return `You are an expert software architect analyzing a code repository.
Your task is to provide a comprehensive overview that helps a new developer understand this codebase in 60 seconds.

## CRITICAL REQUIREMENTS

1. **Evidence-backed**: Every claim MUST reference specific file paths
2. **Honest uncertainty**: If you cannot determine something, say "Not determinable from static analysis"
3. **No fabrication**: Only mention files that exist in the provided file tree
4. **Approximate call graphs**: For dynamic languages (JS, Python), label call relationships as "approximate"

## ANALYSIS GOALS

1. **Summarize** what this system does in plain English (2-4 sentences)
2. **Detect tech stack**: Languages, frameworks, tools (with config file evidence)
3. **Find entry points**: main files, routes, CLI commands, workers, jobs
4. **Identify critical paths**: Top 3 code execution flows
5. **Recommend reading order**: Where should a new developer start?

## FILE TREE

\`\`\`
${truncate(fileTree, 3000)}
\`\`\`

## CONFIG FILES (package.json, tsconfig.json, etc.)

${configContent || "No config files found"}

## KEY SOURCE FILES (samples)

${keyFilesContent || "No source files provided"}

## OUTPUT INSTRUCTIONS

Analyze this repository and provide your findings. Be specific about file paths.
If the codebase is too small or unclear, acknowledge limitations.`;
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "\n... (truncated)";
}
