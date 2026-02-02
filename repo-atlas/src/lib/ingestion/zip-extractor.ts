import JSZip from "jszip";
import type { FileData } from "@/types";
import {
  shouldIgnore,
  shouldAlwaysInclude,
  isCodeFile,
  getExtension,
  getLanguageFromExtension,
} from "./ignore-patterns";

/**
 * Extract files from a ZIP file
 */
export async function extractZipFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Map<string, FileData>> {
  const files = new Map<string, FileData>();

  // Load the ZIP file
  const zip = await JSZip.loadAsync(file, {
    // Progress callback for loading
    // @ts-ignore - JSZip types don't include this callback
    onProgress: (metadata: { percent: number }) => {
      onProgress?.(Math.round(metadata.percent * 0.5)); // First 50% for loading
    },
  });

  // Get all file entries (not directories)
  const entries = Object.entries(zip.files).filter(
    ([_, zipEntry]) => !zipEntry.dir
  );
  const totalEntries = entries.length;
  let processedEntries = 0;

  for (const [path, zipEntry] of entries) {
    // Normalize path (remove leading slash if present)
    const normalizedPath = path.replace(/^\//, "");

    // Skip ignored files unless they should always be included
    if (
      shouldIgnore(normalizedPath) &&
      !shouldAlwaysInclude(normalizedPath)
    ) {
      processedEntries++;
      onProgress?.(50 + Math.round((processedEntries / totalEntries) * 50));
      continue;
    }

    // Only read code files and config files
    if (
      !isCodeFile(normalizedPath) &&
      !shouldAlwaysInclude(normalizedPath)
    ) {
      processedEntries++;
      onProgress?.(50 + Math.round((processedEntries / totalEntries) * 50));
      continue;
    }

    try {
      // Read file content as string
      const content = await zipEntry.async("string");
      const extension = getExtension(normalizedPath);
      const language = getLanguageFromExtension(extension);
      const name = normalizedPath.split("/").pop() || normalizedPath;

      files.set(normalizedPath, {
        path: normalizedPath,
        name,
        content,
        size: content.length,
        language,
        extension,
      });
    } catch (error) {
      console.error(`Error extracting file ${path}:`, error);
    }

    processedEntries++;
    onProgress?.(50 + Math.round((processedEntries / totalEntries) * 50));
  }

  return files;
}

/**
 * Check if a file is a valid ZIP file
 */
export function isZipFile(file: File): boolean {
  return (
    file.type === "application/zip" ||
    file.type === "application/x-zip-compressed" ||
    file.name.endsWith(".zip")
  );
}

/**
 * Get the root folder name from ZIP contents
 */
export function getZipRootFolder(files: Map<string, FileData>): string | null {
  const paths = Array.from(files.keys());
  if (paths.length === 0) return null;

  // Check if all files have a common root folder
  const firstSegments = paths.map((p) => p.split("/")[0]);
  const uniqueRoots = new Set(firstSegments);

  if (uniqueRoots.size === 1) {
    return firstSegments[0];
  }

  return null;
}

/**
 * Strip the common root folder from all paths in the file map
 */
export function stripRootFolder(
  files: Map<string, FileData>
): Map<string, FileData> {
  const rootFolder = getZipRootFolder(files);
  if (!rootFolder) return files;

  const strippedFiles = new Map<string, FileData>();
  const prefix = rootFolder + "/";

  for (const [path, data] of files) {
    if (path.startsWith(prefix)) {
      const newPath = path.substring(prefix.length);
      strippedFiles.set(newPath, { ...data, path: newPath });
    } else if (path === rootFolder) {
      // Skip the root folder itself
      continue;
    } else {
      strippedFiles.set(path, data);
    }
  }

  return strippedFiles;
}
