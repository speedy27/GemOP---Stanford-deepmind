"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Boxes,
  Loader2,
  RefreshCw,
  FileWarning,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useGemini } from "@/hooks/use-gemini";
import { useRepoStore, useUIStore } from "@/stores";

interface Module {
  name: string;
  path: string;
  description: string;
  responsibilities: string[];
  exports: string[];
  dependencies: string[];
}

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const { analyzeWithGemini, isLoading, error, isConfigured } = useGemini();
  const filesMap = useRepoStore((s) => s.files);
  const files = Array.from(filesMap.values());
  const setApiKeyModalOpen = useUIStore((s) => s.setApiKeyModalOpen);

  const runAnalysis = async () => {
    if (!isConfigured || files.length === 0) return;

    const repoFiles = files.map((f: { path: string; content: string }) => ({
      path: f.path,
      content: f.content,
    }));

    const result = await analyzeWithGemini(repoFiles, "modules");

    if (result?.metrics?.modules) {
      setModules(result.metrics.modules as Module[]);
    }
    setHasAnalyzed(true);
  };

  if (!isConfigured) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Modules" description="Deep dive into each module's responsibilities" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Boxes className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">API Key Required</h2>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Configure your Gemini API key to enable module analysis.
              </p>
              <Button onClick={() => setApiKeyModalOpen(true)}>Configure API Key</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Modules" description="Deep dive into each module's responsibilities" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileWarning className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Repository Loaded</h2>
              <p className="text-muted-foreground text-center max-w-md">
                Upload a repository to analyze its modules.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Modules" description="Deep dive into each module's responsibilities" />

      <div className="flex-1 p-6 overflow-auto">
        {!hasAnalyzed && !isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Boxes className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Discover the module structure of your codebase with AI-powered analysis.
              </p>
              <Button onClick={runAnalysis} size="lg">
                <Boxes className="mr-2 h-4 w-4" />
                Analyze Modules
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Analyzing Modules...</h3>
              <p className="text-muted-foreground">Detecting module boundaries and responsibilities...</p>
            </CardContent>
          </Card>
        )}

        {hasAnalyzed && !isLoading && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Found {modules.length} modules</h3>
              <Button variant="outline" onClick={runAnalysis}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Re-analyze
              </Button>
            </div>

            <div className="grid gap-4">
              {modules.map((mod, i) => (
                <Card key={i}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Boxes className="h-5 w-5" />
                      {mod.name}
                      <code className="text-sm font-normal text-muted-foreground ml-2">
                        {mod.path}
                      </code>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{mod.description}</p>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Responsibilities</h4>
                        <ul className="space-y-1">
                          {mod.responsibilities?.map((r, j) => (
                            <li key={j} className="text-sm flex items-start gap-1">
                              <ChevronRight className="h-4 w-4 shrink-0 mt-0.5" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Exports</h4>
                        <div className="flex flex-wrap gap-1">
                          {mod.exports?.map((e, j) => (
                            <Badge key={j} variant="secondary" className="text-xs">
                              {e}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Dependencies</h4>
                        <div className="flex flex-wrap gap-1">
                          {mod.dependencies?.map((d, j) => (
                            <Badge key={j} variant="outline" className="text-xs">
                              <ArrowRight className="h-3 w-3 mr-1" />
                              {d}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
