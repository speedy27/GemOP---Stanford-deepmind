"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Map as MapIcon, GitBranch, Search, FileCode, Shield, BookOpen } from "lucide-react";
import { UploadZone } from "@/components/upload";
import { FileTreePreview } from "@/components/upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRepoStore } from "@/stores";
import type { FileData, TreeNode, RepoMetadata } from "@/types";

export default function Home() {
  const router = useRouter();
  const setFiles = useRepoStore((s) => s.setFiles);
  const setFileTree = useRepoStore((s) => s.setFileTree);
  const setMetadata = useRepoStore((s) => s.setMetadata);
  const files = useRepoStore((s) => s.files);
  const fileTree = useRepoStore((s) => s.fileTree);
  const metadata = useRepoStore((s) => s.metadata);
  const [error, setError] = useState<string | null>(null);

  const handleUploadComplete = useCallback(
    (files: Map<string, FileData>, tree: TreeNode, metadata: RepoMetadata) => {
      setFiles(files);
      setFileTree(tree);
      setMetadata(metadata);
      setError(null);
    },
    [setFiles, setFileTree, setMetadata]
  );

  const handleAnalyze = useCallback(() => {
    router.push("/overview");
  }, [router]);

  const handleClear = useCallback(() => {
    setFiles(new Map());
    setFileTree(null);
    setMetadata(null);
  }, [setFiles, setFileTree, setMetadata]);

  const hasFiles = files.size > 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <MapIcon className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">RepoAtlas</span>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary">Powered by Gemini 3 Pro</Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        {!hasFiles ? (
          <>
            {/* Hero Section */}
            <div className="mx-auto max-w-3xl text-center mb-12">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl mb-4">
                Understand Any Codebase in Minutes
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Turn source code into a complete, navigable, evidence-backed map
                of your system. Architecture, dependencies, critical paths, and
                AI-powered exploration.
              </p>
            </div>

            {/* Upload Zone */}
            <div className="mx-auto max-w-3xl mb-16">
              <UploadZone
                onUploadComplete={handleUploadComplete}
                onError={setError}
              />
              {error && (
                <p className="mt-4 text-center text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>

            {/* Features Grid */}
            <div className="mx-auto max-w-5xl">
              <h2 className="text-2xl font-semibold text-center mb-8">
                What RepoAtlas Provides
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <FeatureCard
                  icon={<MapIcon className="h-6 w-6" />}
                  title="Architecture Map"
                  description="Interactive dependency graphs showing modules, files, and how they connect"
                />
                <FeatureCard
                  icon={<GitBranch className="h-6 w-6" />}
                  title="Critical Paths"
                  description="Identify the most important code paths from entry points to data"
                />
                <FeatureCard
                  icon={<Search className="h-6 w-6" />}
                  title="Ask Gemini"
                  description="Context-aware AI Q&A about any part of the codebase with evidence"
                />
                <FeatureCard
                  icon={<FileCode className="h-6 w-6" />}
                  title="Deep Dives"
                  description="Per-module explanations of responsibilities, boundaries, and business rules"
                />
                <FeatureCard
                  icon={<BookOpen className="h-6 w-6" />}
                  title="Guided Reading"
                  description="Step-by-step reading order to understand the codebase efficiently"
                />
                <FeatureCard
                  icon={<Shield className="h-6 w-6" />}
                  title="Security Snapshot"
                  description="Entry points, auth middleware, and potential security signals"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Repository Preview */}
            <div className="mx-auto max-w-4xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold">{metadata?.name}</h1>
                  <p className="text-muted-foreground">
                    {files.size} files ready for analysis
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleClear}>
                    Upload Different Repo
                  </Button>
                  <Button onClick={handleAnalyze}>
                    Start Analysis
                  </Button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Stats Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Repository Stats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Files</span>
                        <span className="font-medium">{metadata?.totalFiles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Size</span>
                        <span className="font-medium">
                          {formatBytes(metadata?.totalSize || 0)}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block mb-2">
                          Languages
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {metadata?.languages.slice(0, 6).map((lang) => (
                            <Badge key={lang.name} variant="secondary">
                              {lang.name} ({lang.percentage}%)
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* File Tree Preview */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">File Structure</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {fileTree && (
                      <FileTreePreview tree={fileTree} maxHeight="300px" />
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p>
            RepoAtlas uses Gemini 3 Pro for AI-powered analysis. Your code is
            processed locally and sent to Gemini only for analysis.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <h3 className="font-semibold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
