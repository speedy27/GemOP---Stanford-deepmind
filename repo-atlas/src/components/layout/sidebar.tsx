"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Map,
  LayoutGrid,
  GitFork,
  Boxes,
  Target,
  BookOpen,
  Shield,
  MessageSquare,
  Download,
  ChevronLeft,
  ChevronRight,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useUIStore } from "@/stores";
import { useRepoStore } from "@/stores";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  description?: string;
}

const navItems: NavItem[] = [
  {
    href: "/overview",
    label: "Overview",
    icon: <LayoutGrid className="h-5 w-5" />,
    description: "60-second understanding",
  },
  {
    href: "/architecture",
    label: "Architecture",
    icon: <GitFork className="h-5 w-5" />,
    description: "Component & dependency maps",
  },
  {
    href: "/modules",
    label: "Modules",
    icon: <Boxes className="h-5 w-5" />,
    description: "Deep dive per module",
  },
  {
    href: "/critical",
    label: "Critical Code",
    icon: <Target className="h-5 w-5" />,
    description: "Most important files",
  },
  {
    href: "/reading-order",
    label: "Reading Order",
    icon: <BookOpen className="h-5 w-5" />,
    description: "Guided learning path",
  },
  {
    href: "/security",
    label: "Security",
    icon: <Shield className="h-5 w-5" />,
    description: "Entry points & auth",
  },
  {
    href: "/ask",
    label: "Ask Gemini",
    icon: <MessageSquare className="h-5 w-5" />,
    description: "AI-powered Q&A",
  },
  {
    href: "/export",
    label: "Export",
    icon: <Download className="h-5 w-5" />,
    description: "Download documentation",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const setCollapsed = useUIStore((s) => s.setSidebarCollapsed);
  const metadata = useRepoStore((s) => s.metadata);

  return (
    <div
      className={cn(
        "flex flex-col border-r bg-card transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-4">
        <Link href="/" className="flex items-center gap-2">
          <Map className="h-6 w-6 text-primary shrink-0" />
          {!collapsed && <span className="font-bold">RepoAtlas</span>}
        </Link>
      </div>

      {/* Repo Name */}
      {!collapsed && metadata && (
        <div className="border-b p-4">
          <p className="text-sm font-medium truncate">{metadata.name}</p>
          <p className="text-xs text-muted-foreground">
            {metadata.totalFiles} files
          </p>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const linkContent = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {item.icon}
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{item.label}</p>
                    {item.description && (
                      <p
                        className={cn(
                          "text-xs truncate",
                          isActive
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                )}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href} delayDuration={0}>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent side="right">
                    <p className="font-medium">{item.label}</p>
                    {item.description && (
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return linkContent;
          })}
        </nav>
      </ScrollArea>

      {/* Back to Upload */}
      <div className="border-t p-2">
        {collapsed ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Link href="/">
                <Button variant="ghost" size="icon" className="w-full">
                  <Home className="h-5 w-5" />
                </Button>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">Upload new repo</TooltipContent>
          </Tooltip>
        ) : (
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <Home className="h-4 w-4" />
              Upload new repo
            </Button>
          </Link>
        )}
      </div>

      {/* Collapse Toggle */}
      <div className="border-t p-2">
        <Button
          variant="ghost"
          size="icon"
          className="w-full"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
