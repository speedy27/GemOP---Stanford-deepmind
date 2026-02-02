'use client';

/**
 * Analysis Result Display Components
 * 
 * Components for displaying AI analysis results
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  FileCode,
  GitBranch,
  AlertTriangle,
  CheckCircle,
  Info,
  BookOpen,
  Layers,
  Shield,
} from 'lucide-react';
import type { OverviewAnalysis, CriticalPath, ReadingRecommendation } from '@/types/analysis.types';

interface OverviewDisplayProps {
  analysis: OverviewAnalysis;
}

export function OverviewDisplay({ analysis }: OverviewDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{analysis.summary}</p>
          <div className="flex items-center gap-2 mt-4">
            <Badge variant={analysis.confidence === 'high' ? 'default' : 'secondary'}>
              {analysis.confidence} confidence
            </Badge>
          </div>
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
            {/* Languages */}
            <div>
              <h4 className="font-medium mb-2">Languages</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.stack.primaryLanguages.map((lang, i) => (
                  <Badge key={i} variant="outline">
                    {lang.name} ({lang.percentage}%)
                  </Badge>
                ))}
              </div>
            </div>

            {/* Frameworks */}
            <div>
              <h4 className="font-medium mb-2">Frameworks & Tools</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.stack.frameworks.map((fw, i) => (
                  <Badge key={i} variant="secondary">
                    {fw.name}
                    <span className="ml-1 text-xs opacity-70">({fw.category})</span>
                  </Badge>
                ))}
              </div>
            </div>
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
          <ScrollArea className="h-48">
            <div className="space-y-2">
              {analysis.entryPoints.map((entry, i) => (
                <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-muted/50">
                  <Badge variant="outline" className="mt-0.5">
                    {entry.type}
                  </Badge>
                  <div>
                    <code className="text-sm font-mono">{entry.path}</code>
                    <p className="text-sm text-muted-foreground">{entry.description}</p>
                  </div>
                </div>
              ))}
              {analysis.entryPoints.length === 0 && (
                <p className="text-muted-foreground">No entry points detected</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Critical Paths */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Critical Paths
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysis.criticalPaths.map((path, i) => (
              <CriticalPathDisplay key={i} path={path} index={i} />
            ))}
            {analysis.criticalPaths.length === 0 && (
              <p className="text-muted-foreground">No critical paths detected</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reading Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Recommended Reading Order
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {analysis.readingRecommendations
              .sort((a, b) => a.priority - b.priority)
              .map((rec, i) => (
                <ReadingRecDisplay key={i} recommendation={rec} index={i} />
              ))}
            {analysis.readingRecommendations.length === 0 && (
              <p className="text-muted-foreground">No reading recommendations available</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Limitations */}
      {analysis.limitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Analysis Limitations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {analysis.limitations.map((lim, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-yellow-500">•</span>
                  {lim}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function CriticalPathDisplay({ path, index }: { path: CriticalPath; index: number }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <Badge>{index + 1}</Badge>
        <h4 className="font-medium">{path.name}</h4>
      </div>
      <p className="text-sm text-muted-foreground mb-3">{path.description}</p>
      <div className="flex flex-wrap gap-1">
        {path.files.map((file, i) => (
          <code key={i} className="text-xs bg-muted px-1.5 py-0.5 rounded">
            {file}
          </code>
        ))}
      </div>
    </div>
  );
}

function ReadingRecDisplay({
  recommendation,
  index,
}: {
  recommendation: ReadingRecommendation;
  index: number;
}) {
  return (
    <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
      <Badge variant="outline" className="mt-0.5 min-w-[24px] justify-center">
        {index + 1}
      </Badge>
      <div className="flex-1">
        <code className="text-sm font-mono">{recommendation.file}</code>
        <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
      </div>
    </div>
  );
}

// Security Analysis Display
interface SecurityDisplayProps {
  vulnerabilities: Array<{
    type: string;
    severity: string;
    file: string;
    line: number;
    description: string;
    recommendation: string;
  }>;
  patterns: Array<{ name: string; status: string; description: string }>;
}

export function SecurityDisplay({ vulnerabilities, patterns }: SecurityDisplayProps) {
  const severityColors: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500',
  };

  return (
    <div className="space-y-6">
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
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span>No vulnerabilities detected</span>
            </div>
          ) : (
            <div className="space-y-4">
              {vulnerabilities.map((vuln, i) => (
                <div key={i} className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`w-2 h-2 rounded-full ${severityColors[vuln.severity] || 'bg-gray-500'}`}
                    />
                    <Badge variant="outline">{vuln.severity}</Badge>
                    <span className="font-medium">{vuln.type}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{vuln.description}</p>
                  <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                    {vuln.file}:{vuln.line}
                  </code>
                  <p className="text-sm mt-2">
                    <strong>Recommendation:</strong> {vuln.recommendation}
                  </p>
                </div>
              ))}
            </div>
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
              <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <span>{pattern.name}</span>
                <Badge
                  variant={
                    pattern.status === 'good'
                      ? 'default'
                      : pattern.status === 'missing'
                        ? 'destructive'
                        : 'secondary'
                  }
                >
                  {pattern.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Loading Skeleton
export function AnalysisSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader>
            <div className="h-6 w-32 bg-muted animate-pulse rounded" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-4 w-full bg-muted animate-pulse rounded" />
              <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
