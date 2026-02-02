"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Loader2,
  RefreshCw,
  FileWarning,
  Clock,
  CheckCircle,
} from "lucide-react";
import { useGemini } from "@/hooks/use-gemini";
import { useRepoStore, useUIStore } from "@/stores";

interface ReadingStep {
  step: number;
  file: string;
  reason: string;
  timeEstimate: string;
}

interface Concept {
  name: string;
  files: string[];
  description: string;
}

export default function ReadingOrderPage() {
  const [readingOrder, setReadingOrder] = useState<ReadingStep[]>([]);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const { analyzeWithGemini, isLoading, isConfigured } = useGemini();
  const filesMap = useRepoStore((s) => s.files);
  const files = Array.from(filesMap.values());
  const setApiKeyModalOpen = useUIStore((s) => s.setApiKeyModalOpen);

  const runAnalysis = async () => {
    if (!isConfigured || files.length === 0) return;

    const repoFiles = files.map((f: { path: string; content: string }) => ({
      path: f.path,
      content: f.content,
    }));

    const result = await analyzeWithGemini(repoFiles, "reading-order");

    if (result?.metrics) {
      setReadingOrder((result.metrics.readingOrder as ReadingStep[]) || []);
      setConcepts((result.metrics.concepts as Concept[]) || []);
    }
    setHasAnalyzed(true);
  };

  const toggleStep = (step: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(step)) {
        next.delete(step);
      } else {
        next.add(step);
      }
      return next;
    });
  };

  if (!isConfigured) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Reading Order" description="Guided path to understand the codebase" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">API Key Required</h2>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Configure your Gemini API key to generate a reading order.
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
        <Header title="Reading Order" description="Guided path to understand the codebase" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileWarning className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Repository Loaded</h2>
              <p className="text-muted-foreground">Upload a repository to generate a reading order.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Reading Order" description="Guided path to understand the codebase" />

      <div className="flex-1 p-6 overflow-auto">
        {!hasAnalyzed && !isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Generate Reading Order</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Get an AI-generated reading plan to understand this codebase efficiently.
              </p>
              <Button onClick={runAnalysis} size="lg">
                <BookOpen className="mr-2 h-4 w-4" />
                Generate Reading Plan
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">Generating Reading Order...</h3>
            </CardContent>
          </Card>
        )}

        {hasAnalyzed && !isLoading && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">
                  {completedSteps.size} / {readingOrder.length} completed
                </h3>
                <div className="w-full bg-muted rounded-full h-2 mt-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${(completedSteps.size / readingOrder.length) * 100}%` }}
                  />
                </div>
              </div>
              <Button variant="outline" onClick={runAnalysis}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
            </div>

            {/* Reading Steps */}
            <div className="space-y-3">
              {readingOrder.map((step, i) => (
                <Card
                  key={i}
                  className={`cursor-pointer transition-all ${
                    completedSteps.has(step.step) ? "bg-muted/50 border-green-500" : ""
                  }`}
                  onClick={() => toggleStep(step.step)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          completedSteps.has(step.step)
                            ? "bg-green-500 text-white"
                            : "bg-muted"
                        }`}
                      >
                        {completedSteps.has(step.step) ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : (
                          step.step
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <code className="font-mono font-medium">{step.file}</code>
                          {step.timeEstimate && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {step.timeEstimate}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{step.reason}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Concepts */}
            {concepts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Key Concepts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {concepts.map((concept, i) => (
                      <div key={i} className="border-b last:border-0 pb-4 last:pb-0">
                        <h4 className="font-medium mb-1">{concept.name}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{concept.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {concept.files.map((file, j) => (
                            <code key={j} className="text-xs bg-muted px-1.5 py-0.5 rounded">
                              {file}
                            </code>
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
