"use client";

import { useState, useCallback } from "react";
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TreeNode } from "@/types";

interface FileTreePreviewProps {
  tree: TreeNode;
  onFileSelect?: (node: TreeNode) => void;
  maxHeight?: string;
}

export function FileTreePreview({
  tree,
  onFileSelect,
  maxHeight = "400px",
}: FileTreePreviewProps) {
  return (
    <ScrollArea className={`w-full border rounded-md`} style={{ maxHeight }}>
      <div className="p-2">
        {tree.children?.map((child) => (
          <TreeNodeItem
            key={child.path}
            node={child}
            level={0}
            onSelect={onFileSelect}
          />
        ))}
      </div>
    </ScrollArea>
  );
}

interface TreeNodeItemProps {
  node: TreeNode;
  level: number;
  onSelect?: (node: TreeNode) => void;
}

function TreeNodeItem({ node, level, onSelect }: TreeNodeItemProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2);
  const isDirectory = node.type === "directory";
  const hasChildren = isDirectory && node.children && node.children.length > 0;

  const handleClick = useCallback(() => {
    if (isDirectory) {
      setIsExpanded((prev) => !prev);
    } else if (onSelect) {
      onSelect(node);
    }
  }, [isDirectory, node, onSelect]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-1 py-1 px-2 rounded-sm cursor-pointer hover:bg-muted/50",
          "select-none text-sm"
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
      >
        {isDirectory ? (
          <>
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              )
            ) : (
              <span className="w-4" />
            )}
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 shrink-0 text-blue-500" />
            ) : (
              <Folder className="h-4 w-4 shrink-0 text-blue-500" />
            )}
          </>
        ) : (
          <>
            <span className="w-4" />
            <File className="h-4 w-4 shrink-0 text-muted-foreground" />
          </>
        )}

        <span className="truncate flex-1">{node.name}</span>

        {node.data?.language && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
            {node.data.language}
          </Badge>
        )}
      </div>

      {isDirectory && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNodeItem
              key={child.path}
              node={child}
              level={level + 1}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Language color mapping for badges
const languageColors: Record<string, string> = {
  typescript: "bg-blue-100 text-blue-800",
  javascript: "bg-yellow-100 text-yellow-800",
  python: "bg-green-100 text-green-800",
  go: "bg-cyan-100 text-cyan-800",
  rust: "bg-orange-100 text-orange-800",
  java: "bg-red-100 text-red-800",
  kotlin: "bg-purple-100 text-purple-800",
  swift: "bg-orange-100 text-orange-800",
  ruby: "bg-red-100 text-red-800",
  php: "bg-indigo-100 text-indigo-800",
  csharp: "bg-purple-100 text-purple-800",
  cpp: "bg-blue-100 text-blue-800",
  c: "bg-gray-100 text-gray-800",
};
