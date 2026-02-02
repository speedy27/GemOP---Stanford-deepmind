"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  GitFork,
  Loader2,
  RefreshCw,
  FileWarning,
  Layers,
  ArrowRight,
} from "lucide-react";
import { useGemini } from "@/hooks/use-gemini";
import { useRepoStore, useUIStore } from "@/stores";

interface ArchLayer {
  name: string;
  description: string;
  files: string[];
}

interface ArchPattern {
  name: string;
  description: string;
  evidence: string[];
}

interface ArchDependency {
  from: string;
  to: string;
  type: string;
}

export default function ArchitecturePage() {
  const [layers, setLayers] = useState<ArchLayer[]>([]);
  const [patterns, setPatterns] = useState<ArchPattern[]>([]);
  const [dependencies, setDependencies] = useState<ArchDependency[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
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

    const result = await analyzeWithGemini(repoFiles, "architecture");

    if (result?.metrics) {
      setLayers((result.metrics.layers as ArchLayer[]) || []);
      setPatterns((result.metrics.patterns as ArchPattern[]) || []);
      setDependencies((result.metrics.dependencies as ArchDependency[]) || []);
    }
    if (result?.suggestions) {
      setSuggestions(result.suggestions);
    }
    setHasAnalyzed(true);
  };

  if (!isConfigured) {
    return (
      <div className="flex flex-col h-full">
        <Header
          title="Architecture Map"
          description="Interactive component & dependency visualization"
        />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <GitFork className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">API Key Required</h2>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Configure your Gemini API key to analyze the architecture.
              </p>
              <Button onClick={() => setApiKeyModalOpen(true)}>
                Configure API Key
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <Header
          title="Architecture Map"
          description="Interactive component & dependency visualization"
        />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileWarning className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Repository Loaded</h2>
              <p className="text-muted-foreground text-center max-w-md">
                Upload a repository to analyze its architecture.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Architecture Map"
        description="Interactive component & dependency visualization"
      />

      <div className="flex-1 p-6 overflow-auto">
        {!hasAnalyzed && !isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GitFork className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Discover the architecture layers, patterns, and dependencies in your codebase.
              </p>
              <Button onClick={runAnalysis} size="lg">
                <GitFork className="mr-2 h-4 w-4" />
                Analyze Architecture
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Analyzing Architecture...</h3>
              <p className="text-muted-foreground">
                Detecting layers, patterns, and dependencies...
              </p>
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

            {/* Architecture Layers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5" />
                  Architecture Layers ({layers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {layers.map((layer, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <h4 className="font-semibold mb-1">{layer.name}</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {layer.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {layer.files?.slice(0, 10).map((file, j) => (
                          <code
                            key={j}
                            className="text-xs bg-muted px-1.5 py-0.5 rounded"
                          >
                            {file}
                          </code>
                        ))}
                        {layer.files?.length > 10 && (
                          <Badge variant="secondary">
                            +{layer.files.length - 10} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                  {layers.length === 0 && (
                    <p className="text-muted-foreground">No layers detected</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Design Patterns */}
            <Card>
              <CardHeader>
                <CardTitle>Design Patterns ({patterns.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patterns.map((pattern, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge>{pattern.name}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {pattern.description}
                      </p>
                      {pattern.evidence?.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          <strong>Evidence:</strong>{" "}
                          {pattern.evidence.slice(0, 3).join(", ")}
                        </div>
                      )}
                    </div>
                  ))}
                  {patterns.length === 0 && (
                    <p className="text-muted-foreground">No patterns detected</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Dependencies */}
            {dependencies.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Key Dependencies ({dependencies.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2">
                      {dependencies.slice(0, 20).map((dep, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded"
                        >
                          <code className="text-xs">{dep.from}</code>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          <code className="text-xs">{dep.to}</code>
                          <Badge variant="outline" className="ml-auto text-xs">
                            {dep.type}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Suggestions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {suggestions.map((suggestion, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-primary">•</span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
