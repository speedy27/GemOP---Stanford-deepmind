"use client";

import { useRef, useCallback, useState } from "react";
import { Archive, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isZipFile } from "@/lib/ingestion";

interface ZipUploadProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

export function ZipUpload({ onFileSelected, disabled }: ZipUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setError(null);
      const file = e.target.files?.[0];
      if (file) {
        if (!isZipFile(file)) {
          setError("Please select a valid ZIP file");
          return;
        }
        onFileSelected(file);
      }
      // Reset the input
      e.target.value = "";
    },
    [onFileSelected]
  );

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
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
        <Archive className="h-8 w-8" />
        <span className="text-sm font-medium">Upload ZIP</span>
        <span className="text-xs text-muted-foreground">
          Upload a zipped repository
        </span>
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
