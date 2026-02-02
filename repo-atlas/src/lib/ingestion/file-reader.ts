import type { FileData, TreeNode } from "@/types";
import {
  shouldIgnore,
  shouldAlwaysInclude,
  isCodeFile,
  getExtension,
  getLanguageFromExtension,
} from "./ignore-patterns";

/**
 * Read files from a FileList (from folder selection)
 */
export async function readFilesFromFileList(
  fileList: FileList,
  onProgress?: (progress: number) => void
): Promise<Map<string, FileData>> {
  const files = new Map<string, FileData>();
  const totalFiles = fileList.length;
  let processedFiles = 0;

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    // webkitRelativePath gives us the relative path from the selected folder
    const relativePath = (file as File & { webkitRelativePath?: string })
      .webkitRelativePath || file.name;

    // Skip ignored files unless they should always be included
    if (shouldIgnore(relativePath) && !shouldAlwaysInclude(relativePath)) {
      processedFiles++;
      onProgress?.(Math.round((processedFiles / totalFiles) * 100));
      continue;
    }

    // Only read code files and config files
    if (!isCodeFile(relativePath) && !shouldAlwaysInclude(relativePath)) {
      processedFiles++;
      onProgress?.(Math.round((processedFiles / totalFiles) * 100));
      continue;
    }

    try {
      const content = await readFileContent(file);
      const extension = getExtension(relativePath);
      const language = getLanguageFromExtension(extension);

      files.set(relativePath, {
        path: relativePath,
        name: file.name,
        content,
        size: file.size,
        language,
        extension,
      });
    } catch (error) {
      console.error(`Error reading file ${relativePath}:`, error);
    }

    processedFiles++;
    onProgress?.(Math.round((processedFiles / totalFiles) * 100));
  }

  return files;
}

/**
 * Read a single file's content as text
 */
export function readFileContent(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
    reader.readAsText(file);
  });
}

/**
 * Build a tree structure from a flat file map
 */
export function buildFileTree(files: Map<string, FileData>): TreeNode {
  const root: TreeNode = {
    name: "root",
    path: "",
    type: "directory",
    children: [],
  };

  for (const [path, fileData] of files) {
    const segments = path.split("/").filter(Boolean);
    let currentNode = root;

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const isLast = i === segments.length - 1;
      const currentPath = segments.slice(0, i + 1).join("/");

      if (isLast) {
        // Add file node
        currentNode.children = currentNode.children || [];
        currentNode.children.push({
          name: segment,
          path: currentPath,
          type: "file",
          data: fileData,
        });
      } else {
        // Find or create directory node
        currentNode.children = currentNode.children || [];
        let dirNode = currentNode.children.find(
          (n) => n.name === segment && n.type === "directory"
        );

        if (!dirNode) {
          dirNode = {
            name: segment,
            path: currentPath,
            type: "directory",
            children: [],
          };
          currentNode.children.push(dirNode);
        }

        currentNode = dirNode;
      }
    }
  }

  // Sort children: directories first, then files, both alphabetically
  sortTreeNode(root);

  return root;
}

/**
 * Recursively sort tree nodes
 */
function sortTreeNode(node: TreeNode): void {
  if (node.children) {
    node.children.sort((a, b) => {
      // Directories first
      if (a.type !== b.type) {
        return a.type === "directory" ? -1 : 1;
      }
      // Then alphabetically
      return a.name.localeCompare(b.name);
    });

    for (const child of node.children) {
      sortTreeNode(child);
    }
  }
}

/**
 * Count files by language
 */
export function countFilesByLanguage(
  files: Map<string, FileData>
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const file of files.values()) {
    if (file.language) {
      counts.set(file.language, (counts.get(file.language) || 0) + 1);
    }
  }

  return counts;
}

/**
 * Calculate total lines of code
 */
export function calculateTotalLines(files: Map<string, FileData>): number {
  let total = 0;
  for (const file of files.values()) {
    total += file.content.split("\n").length;
  }
  return total;
}

/**
 * Get the estimated repo name from file paths
 */
export function getRepoName(files: Map<string, FileData>): string {
  const paths = Array.from(files.keys());
  if (paths.length === 0) return "Unknown Repository";

  // Get the first segment of the first path
  const firstPath = paths[0];
  const firstSegment = firstPath.split("/")[0];

  // If all paths start with the same segment, use it as the repo name
  const allSameRoot = paths.every((p) => p.startsWith(firstSegment + "/") || p === firstSegment);

  if (allSameRoot && firstSegment) {
    return firstSegment;
  }

  return "Repository";
}
