"use client";

import { Key, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUIStore, useAnalysisStore } from "@/stores";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  const apiKey = useUIStore((s) => s.apiKey);
  const setApiKeyModalOpen = useUIStore((s) => s.setApiKeyModalOpen);
  const isAnyLoading = useAnalysisStore((s) => s.isAnyLoading());

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-4">
        {isAnyLoading && (
          <Badge variant="secondary" className="animate-pulse">
            Analyzing...
          </Badge>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => setApiKeyModalOpen(true)}
          className="gap-2"
        >
          <Key className="h-4 w-4" />
          {apiKey ? "API Key Set" : "Set API Key"}
        </Button>
      </div>
    </header>
  );
}
