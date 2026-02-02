"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Loader2,
  RefreshCw,
  FileWarning 
} from "lucide-react";
import { useGemini } from "@/hooks/use-gemini";
import { useRepoStore, useUIStore } from "@/stores";

interface Vulnerability {
  type: string;
  severity: string;
  file: string;
  line: number;
  description: string;
  recommendation: string;
}

interface SecurityPattern {
  name: string;
  status: string;
  description: string;
}

export default function SecurityPage() {
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [patterns, setPatterns] = useState<SecurityPattern[]>([]);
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

    const result = await analyzeWithGemini(repoFiles, "security");
    
    if (result?.metrics) {
      setVulnerabilities((result.metrics.vulnerabilities as Vulnerability[]) || []);
      setPatterns((result.metrics.securityPatterns as SecurityPattern[]) || []);
    }
    setHasAnalyzed(true);
  };

  const severityColors: Record<string, string> = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-blue-500",
  };

  // Show configuration needed
  if (!isConfigured) {
    return (
      <div className="flex flex-col h-full">
        <Header
          title="Security Snapshot"
          description="Entry points, auth middleware, and security signals"
        />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Shield className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">API Key Required</h2>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Configure your Gemini API key to enable security analysis.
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

  // Show no files message
  if (files.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <Header
          title="Security Snapshot"
          description="Entry points, auth middleware, and security signals"
        />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileWarning className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Repository Loaded</h2>
              <p className="text-muted-foreground text-center max-w-md">
                Upload a repository to run security analysis.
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
        title="Security Snapshot"
        description="Entry points, auth middleware, and security signals"
      />

      <div className="flex-1 p-6 overflow-auto">
        {/* Run Analysis Button */}
        {!hasAnalyzed && !isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Shield className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                Run AI-powered security analysis to detect potential vulnerabilities
                and security patterns in your codebase.
              </p>
              <Button onClick={runAnalysis} size="lg">
                <Shield className="mr-2 h-4 w-4" />
                Run Security Analysis
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Analyzing Security...</h3>
              <p className="text-muted-foreground">
                This may take a moment depending on repository size.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="mb-6 border-destructive">
            <CardContent className="flex items-center gap-4 py-4">
              <AlertTriangle className="h-8 w-8 text-destructive" />
              <div>
                <h4 className="font-semibold">Analysis Failed</h4>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <Button variant="outline" onClick={runAnalysis} className="ml-auto">
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {hasAnalyzed && !isLoading && (
          <div className="space-y-6">
            {/* Re-run button */}
            <div className="flex justify-end">
              <Button variant="outline" onClick={runAnalysis}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Re-analyze
              </Button>
            </div>

            {/* Vulnerabilities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Potential Vulnerabilities ({vulnerabilities.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {vulnerabilities.length === 0 ? (
                  <div className="flex items-center gap-2 text-green-600 py-4">
                    <CheckCircle className="h-5 w-5" />
                    <span>No obvious vulnerabilities detected</span>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {vulnerabilities.map((vuln, i) => (
                        <div key={i} className="border rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`w-2 h-2 rounded-full ${severityColors[vuln.severity] || "bg-gray-500"}`}
                            />
                            <Badge variant="outline">{vuln.severity}</Badge>
                            <span className="font-medium">{vuln.type}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {vuln.description}
                          </p>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                            {vuln.file}:{vuln.line}
                          </code>
                          <p className="text-sm mt-2">
                            <strong>Recommendation:</strong> {vuln.recommendation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            {/* Security Patterns */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Patterns
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {patterns.map((pattern, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div>
                        <span className="font-medium">{pattern.name}</span>
                        <p className="text-sm text-muted-foreground">
                          {pattern.description}
                        </p>
                      </div>
                      <Badge
                        variant={
                          pattern.status === "good"
                            ? "default"
                            : pattern.status === "missing"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {pattern.status}
                      </Badge>
                    </div>
                  ))}
                  {patterns.length === 0 && (
                    <p className="text-muted-foreground py-4">
                      No security patterns analyzed yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
