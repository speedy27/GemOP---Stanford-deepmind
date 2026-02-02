"use client";

import { useState } from "react";
import {
  Play,
  Loader2,
  Code,
  Layers,
  FileCode,
  AlertTriangle,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRepoStore, useAnalysisStore, useUIStore } from "@/stores";
import { useGemini } from "@/hooks/use-gemini";
import type { OverviewAnalysis } from "@/types";

export default function OverviewPage() {
  const filesMap = useRepoStore((s) => s.files);
  const files = Array.from(filesMap.values());
  const metadata = useRepoStore((s) => s.metadata);
  const overview = useAnalysisStore((s) => s.overview);
  const overviewStatus = useAnalysisStore((s) => s.overviewStatus);
  const setOverview = useAnalysisStore((s) => s.setOverview);
  const setOverviewStatus = useAnalysisStore((s) => s.setOverviewStatus);
  const setApiKeyModalOpen = useUIStore((s) => s.setApiKeyModalOpen);

  const { analyzeWithGemini, isLoading: geminiLoading, error: geminiError, isConfigured } = useGemini();
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async () => {
    if (!isConfigured) {
      setApiKeyModalOpen(true);
      return;
    }

    if (files.length === 0) {
      setError("No files loaded. Please upload a repository first.");
      return;
    }

    setOverviewStatus("loading");
    setError(null);

    try {
      // Prepare files for Gemini
      const repoFiles = files.map((f: { path: string; content: string }) => ({
        path: f.path,
        content: f.content,
      }));

      // Call Gemini for real analysis
      const result = await analyzeWithGemini(repoFiles, "overview");

      if (result?.overview) {
        setOverview(result.overview);
        setOverviewStatus("completed");
      } else {
        throw new Error("No analysis result received from Gemini");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
      setOverviewStatus("error");
    }
  };

  const isLoading = overviewStatus === "loading" || geminiLoading;

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Repository Overview"
        description="60-second understanding of the codebase"
      />

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {/* Analysis Status */}
          {overviewStatus === "idle" && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground mb-4">
                  Run analysis to generate an overview of this repository
                </p>
                <Button onClick={runAnalysis} className="gap-2">
                  <Play className="h-4 w-4" />
                  Start Analysis
                </Button>
                {!isConfigured && (
                  <p className="text-sm text-muted-foreground mt-2">
                    You&apos;ll need to set your Gemini API key first
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {isLoading && <OverviewSkeleton />}

          {(error || geminiError) && (
            <Card className="border-destructive">
              <CardContent className="flex items-center gap-4 py-6">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                  <p className="font-medium">Analysis Failed</p>
                  <p className="text-sm text-muted-foreground">{error || geminiError}</p>
                </div>
                <Button onClick={runAnalysis} variant="outline" className="ml-auto">
                  Retry
                </Button>
              </CardContent>
            </Card>
          )}

          {overview && overviewStatus === "completed" && (
            <>
              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{overview.summary}</p>
                  <Badge variant="outline" className="mt-4">
                    Confidence: {overview.confidence}
                  </Badge>
                </CardContent>
              </Card>

              {/* Tech Stack */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5" />
                    Tech Stack
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Languages</h4>
                      <div className="flex flex-wrap gap-2">
                        {overview.stack.primaryLanguages.map((lang) => (
                          <Badge key={lang.name} variant="secondary">
                            {lang.name} ({lang.percentage}%)
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {overview.stack.frameworks.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-2">Frameworks</h4>
                        <div className="flex flex-wrap gap-2">
                          {overview.stack.frameworks.map((fw) => (
                            <Badge key={fw.name} variant="outline">
                              {fw.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Entry Points */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileCode className="h-5 w-5" />
                    Entry Points
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {overview.entryPoints.map((ep) => (
                      <div
                        key={ep.path}
                        className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                      >
                        <div>
                          <p className="font-mono text-sm">{ep.path}</p>
                          <p className="text-xs text-muted-foreground">
                            {ep.description}
                          </p>
                        </div>
                        <Badge variant="outline">{ep.type}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Reading Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Where to Start Reading</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {overview.readingRecommendations.map((rec, index) => (
                      <div
                        key={rec.file}
                        className="flex items-start gap-4 p-2 rounded-lg hover:bg-muted/50"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-sm truncate">{rec.file}</p>
                          <p className="text-xs text-muted-foreground">
                            {rec.reason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Limitations */}
              {overview.limitations.length > 0 && (
                <Card className="border-amber-200 dark:border-amber-800">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-5 w-5" />
                      Analysis Limitations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      {overview.limitations.map((limitation, i) => (
                        <li key={i}>{limitation}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-28" />
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-16" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-36" />
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
