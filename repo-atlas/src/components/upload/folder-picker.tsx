"use client";

import { useRef, useCallback } from "react";
import { Folder } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FolderPickerProps {
  onFilesSelected: (files: FileList) => void;
  disabled?: boolean;
}

export function FolderPicker({ onFilesSelected, disabled }: FolderPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        onFilesSelected(files);
      }
      // Reset the input so the same folder can be selected again
      e.target.value = "";
    },
    [onFilesSelected]
  );

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        // @ts-ignore - webkitdirectory is not in the standard types
        webkitdirectory=""
        // @ts-ignore
        directory=""
        multiple
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
      />
      <Button
        onClick={handleClick}
        disabled={disabled}
        variant="outline"
        size="lg"
        className="h-auto flex-col gap-2 p-6"
      >
        <Folder className="h-8 w-8" />
        <span className="text-sm font-medium">Select Folder</span>
        <span className="text-xs text-muted-foreground">
          Choose a local repository folder
        </span>
      </Button>
    </div>
  );
}
