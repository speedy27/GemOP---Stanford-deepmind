"use client";

import { useCallback, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { FolderPicker } from "./folder-picker";
import { ZipUpload } from "./zip-upload";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  readFilesFromFileList,
  extractZipFile,
  stripRootFolder,
  buildFileTree,
  getRepoName,
} from "@/lib/ingestion";
import type { FileData, TreeNode, RepoMetadata } from "@/types";

interface UploadZoneProps {
  onUploadComplete: (
    files: Map<string, FileData>,
    tree: TreeNode,
    metadata: RepoMetadata
  ) => void;
  onError?: (error: string) => void;
}

export function UploadZone({ onUploadComplete, onError }: UploadZoneProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = useCallback(
    async (files: Map<string, FileData>) => {
      // Build file tree
      const tree = buildFileTree(files);

      // Calculate metadata
      const languages = new Map<string, { count: number; lines: number }>();
      for (const file of files.values()) {
        if (file.language) {
          const existing = languages.get(file.language) || { count: 0, lines: 0 };
          languages.set(file.language, {
            count: existing.count + 1,
            lines: existing.lines + file.content.split("\n").length,
          });
        }
      }

      const totalLines = Array.from(files.values()).reduce(
        (sum, f) => sum + f.content.split("\n").length,
        0
      );

      const metadata: RepoMetadata = {
        name: getRepoName(files),
        totalFiles: files.size,
        totalSize: Array.from(files.values()).reduce((sum, f) => sum + f.size, 0),
        languages: Array.from(languages.entries())
          .map(([name, stats]) => ({
            name,
            fileCount: stats.count,
            lineCount: stats.lines,
            percentage: Math.round((stats.lines / totalLines) * 100),
          }))
          .sort((a, b) => b.percentage - a.percentage),
        frameworks: [], // Will be detected by Gemini
        configFiles: [], // Will be detected later
      };

      onUploadComplete(files, tree, metadata);
    },
    [onUploadComplete]
  );

  const handleFolderSelected = useCallback(
    async (fileList: FileList) => {
      setIsLoading(true);
      setProgress(0);
      try {
        const files = await readFilesFromFileList(fileList, setProgress);
        if (files.size === 0) {
          onError?.("No valid files found in the selected folder");
          return;
        }
        await processFiles(files);
      } catch (error) {
        console.error("Error processing folder:", error);
        onError?.(
          error instanceof Error ? error.message : "Failed to process folder"
        );
      } finally {
        setIsLoading(false);
        setProgress(0);
      }
    },
    [processFiles, onError]
  );

  const handleZipSelected = useCallback(
    async (file: File) => {
      setIsLoading(true);
      setProgress(0);
      try {
        let files = await extractZipFile(file, setProgress);
        // Strip common root folder if present
        files = stripRootFolder(files);
        if (files.size === 0) {
          onError?.("No valid files found in the ZIP file");
          return;
        }
        await processFiles(files);
      } catch (error) {
        console.error("Error processing ZIP:", error);
        onError?.(
          error instanceof Error ? error.message : "Failed to process ZIP file"
        );
      } finally {
        setIsLoading(false);
        setProgress(0);
      }
    },
    [processFiles, onError]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const items = e.dataTransfer.items;
      if (items.length === 1 && items[0].kind === "file") {
        const file = items[0].getAsFile();
        if (file && file.name.endsWith(".zip")) {
          await handleZipSelected(file);
          return;
        }
      }

      // For folders, we need to use the file list approach
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        // Check if it's a ZIP file
        const firstFile = files[0];
        if (firstFile.name.endsWith(".zip")) {
          await handleZipSelected(firstFile);
        }
      }
    },
    [handleZipSelected]
  );

  return (
    <Card
      className={`border-2 border-dashed transition-colors ${
        isDragging ? "border-primary bg-primary/5" : "border-muted"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <CardContent className="flex flex-col items-center justify-center p-12">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="text-center">
              <p className="font-medium">Processing files...</p>
              <p className="text-sm text-muted-foreground">{progress}% complete</p>
            </div>
            <div className="w-64 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-2 mb-8">
              <Upload className="h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Upload your repository</h3>
              <p className="text-sm text-muted-foreground text-center max-w-md">
                Select a folder or upload a ZIP file to analyze your codebase
              </p>
            </div>

            <div className="flex items-center gap-8">
              <FolderPicker onFilesSelected={handleFolderSelected} />

              <div className="flex flex-col items-center gap-2">
                <Separator orientation="vertical" className="h-16" />
                <span className="text-sm text-muted-foreground">or</span>
                <Separator orientation="vertical" className="h-16" />
              </div>

              <ZipUpload onFileSelected={handleZipSelected} />
            </div>

            <p className="mt-8 text-xs text-muted-foreground text-center">
              Drag and drop a ZIP file here, or click the buttons above.
              <br />
              Build artifacts, dependencies, and cache files will be automatically ignored.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
