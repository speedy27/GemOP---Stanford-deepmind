"use client";

import { Header } from "@/components/layout/header";
import { ChatInterface } from "@/components/chat";

export default function AskPage() {
  return (
    <div className="flex flex-col h-full">
      <Header
        title="Ask Gemini"
        description="AI-powered Q&A about the codebase"
      />

      <div className="flex-1 overflow-hidden">
        <ChatInterface />
      </div>
    </div>
  );
}
