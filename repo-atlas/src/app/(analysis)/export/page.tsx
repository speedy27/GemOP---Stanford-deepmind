"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Download,
  FileJson,
  FileText,
  Globe,
  FileWarning,
  Check,
} from "lucide-react";
import { useAnalysisStore, useRepoStore } from "@/stores";
import {
  exportAnalysis,
  downloadBlob,
  generateExportFilename,
  type ExportFormat,
} from "@/lib/export";

export default function ExportPage() {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [exported, setExported] = useState<Set<ExportFormat>>(new Set());

  const overview = useAnalysisStore((s) => s.overview);
  const filesMap = useRepoStore((s) => s.files);
  const files = Array.from(filesMap.values());

  const repoName = files.length > 0 ? files[0].path.split("/")[0] || "repository" : "repository";

  const handleExport = async (format: ExportFormat) => {
    if (!overview) return;

    setExporting(format);

    try {
      const blob = await exportAnalysis(overview, {
        format,
        includeGraph: true,
        includeMetrics: true,
        includePatterns: true,
        includeSuggestions: true,
      });

      const filename = generateExportFilename(repoName, format);
      downloadBlob(blob, filename);

      setExported((prev) => new Set([...prev, format]));
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setExporting(null);
    }
  };

  if (!overview) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Export" description="Download documentation and diagrams" />
        <div className="flex-1 p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileWarning className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Analysis Available</h2>
              <p className="text-muted-foreground text-center max-w-md">
                Run an analysis first (Overview, Security, etc.) to export the results.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const exportOptions = [
    {
      format: "json" as ExportFormat,
      icon: FileJson,
      title: "JSON",
      description: "Raw analysis data in JSON format. Ideal for programmatic use.",
    },
    {
      format: "markdown" as ExportFormat,
      icon: FileText,
      title: "Markdown",
      description: "Human-readable documentation. Perfect for README or wiki.",
    },
    {
      format: "html" as ExportFormat,
      icon: Globe,
      title: "HTML",
      description: "Standalone HTML report. Can be opened in any browser.",
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <Header title="Export" description="Download documentation and diagrams" />

      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Export your analysis results in various formats. All exports include
                the full analysis with metrics, patterns, and suggestions.
              </p>

              <div className="grid gap-4">
                {exportOptions.map((option) => {
                  const Icon = option.icon;
                  const isExporting = exporting === option.format;
                  const wasExported = exported.has(option.format);

                  return (
                    <div
                      key={option.format}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-medium">{option.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleExport(option.format)}
                        disabled={isExporting}
                        variant={wasExported ? "outline" : "default"}
                      >
                        {isExporting ? (
                          "Exporting..."
                        ) : wasExported ? (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Downloaded
                          </>
                        ) : (
                          <>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                          </>
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Analysis Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Analysis Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Type</dt>
                  <dd className="font-medium capitalize">Overview</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Generated</dt>
                  <dd className="font-medium">
                    {new Date().toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Files Analyzed</dt>
                  <dd className="font-medium">{files.length}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
