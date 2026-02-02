"use client";

import { ReactNode } from "react";
import { RepoStoreProvider } from "@/stores/repo-store";
import { AnalysisStoreProvider } from "@/stores/analysis-store";
import { GraphStoreProvider } from "@/stores/graph-store";
import { ChatStoreProvider } from "@/stores/chat-store";
import { UIStoreProvider } from "@/stores/ui-store";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ApiKeyModal } from "@/components/layout/api-key-modal";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <UIStoreProvider>
      <RepoStoreProvider>
        <AnalysisStoreProvider>
          <GraphStoreProvider>
            <ChatStoreProvider>
              <TooltipProvider>
                {children}
                <ApiKeyModal />
              </TooltipProvider>
            </ChatStoreProvider>
          </GraphStoreProvider>
        </AnalysisStoreProvider>
      </RepoStoreProvider>
    </UIStoreProvider>
  );
}
