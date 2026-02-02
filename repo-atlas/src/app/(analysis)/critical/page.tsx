"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Zap,
  Loader2,
  RefreshCw,
  FileWarning,
  FileCode,
  ArrowRight,
} from "lucide-react";
import { useGemini } from "@/hooks/use-gemini";
import { useRepoStore, useUIStore } from "@/stores";

interface CriticalFile {
  path: string;
  importance: string;
  reason: string;
}

interface CriticalFunction {
  name: string;
  file: string;
  importance: string;
  reason: string;
}

interface CallPath {
  name: string;
  description: string;
  steps: string[];
}

export default function CriticalCodePage() {
  const [criticalFiles, setCriticalFiles] = useState<CriticalFile[]>([]);
  const [criticalFunctions, setCriticalFunctions] = useState<CriticalFunction[]>([]);
  const [callPaths, setCallPaths] = useState<CallPath[]>([]);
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

    const result = await analyzeWithGemini(repoFiles, "critical");

    if (result?.metrics) {
      setCriticalFiles((result.metrics.criticalFiles as CriticalFile[]) || []);
      setCriticalFunctions((result.metrics.criticalFunctions as CriticalFunction[]) || []);
    }
    if (result?.overview?.criticalPaths) {
      setCallPaths(result.overview.criticalPaths.map(cp => ({
        name: cp.name,
        description: cp.description,
        steps: cp.files,
      })));
    }
    setHasAnalyzed(true);
  };

  const importanceColors: Record<string, string> = {
    high: "bg-red-500",
    medium: "bg-yellow-500",
    low: "bg-blue-500",
  };

  if (!isConfigured) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Critical Code" description="Most important files and functions" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Zap className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">API Key Required</h2>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Configure your Gemini API key to analyze critical code.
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
        <Header title="Critical Code" description="Most important files and functions" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileWarning className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Repository Loaded</h2>
              <p className="text-muted-foreground">Upload a repository to analyze critical code.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Critical Code" description="Most important files and functions" />

      <div className="flex-1 p-6 overflow-auto">
        {!hasAnalyzed && !isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Zap className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Identify the most critical files and functions in your codebase.
              </p>
              <Button onClick={runAnalysis} size="lg">
                <Zap className="mr-2 h-4 w-4" />
                Find Critical Code
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">Analyzing Critical Code...</h3>
            </CardContent>
          </Card>
        )}

        {hasAnalyzed && !isLoading && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button variant="outline" onClick={runAnalysis}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Re-analyze
              </Button>
            </div>

            {/* Critical Files */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCode className="h-5 w-5" />
                  Critical Files ({criticalFiles.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {criticalFiles.map((file, i) => (
                      <div key={i} className="border rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full ${importanceColors[file.importance] || "bg-gray-500"}`} />
                          <Badge variant="outline">{file.importance}</Badge>
                          <code className="text-sm font-mono">{file.path}</code>
                        </div>
                        <p className="text-sm text-muted-foreground">{file.reason}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Critical Functions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Critical Functions ({criticalFunctions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {criticalFunctions.map((fn, i) => (
                      <div key={i} className="border rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full ${importanceColors[fn.importance] || "bg-gray-500"}`} />
                          <code className="font-semibold">{fn.name}()</code>
                          <span className="text-muted-foreground text-sm">in {fn.file}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{fn.reason}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Call Paths */}
            {callPaths.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Call Paths</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {callPaths.map((path, i) => (
                      <div key={i} className="border rounded-lg p-4">
                        <h4 className="font-medium mb-1">{path.name}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{path.description}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          {path.steps.map((step, j) => (
                            <div key={j} className="flex items-center gap-1">
                              <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{step}</code>
                              {j < path.steps.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
