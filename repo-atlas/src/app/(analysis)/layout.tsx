"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { useRepoStore } from "@/stores";

export default function AnalysisLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const files = useRepoStore((s) => s.files);

  // Redirect to home if no files loaded
  useEffect(() => {
    if (files.size === 0) {
      router.push("/");
    }
  }, [files, router]);

  // Don't render if no files
  if (files.size === 0) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
