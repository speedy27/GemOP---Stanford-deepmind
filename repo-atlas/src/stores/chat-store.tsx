"use client";

import { createStore, useStore } from "zustand";
import { createContext, useContext, useRef, type ReactNode } from "react";
import type { QAContext, QAResponse, QAEvidence } from "@/types";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  evidence?: QAEvidence[];
  isStreaming?: boolean;
}

export interface ChatState {
  // Messages
  messages: ChatMessage[];

  // Context
  context: QAContext;

  // Status
  isLoading: boolean;
  error: string | null;

  // Actions
  addMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;

  setContext: (context: Partial<QAContext>) => void;
  setScope: (scope: QAContext["scope"], scopePath?: string) => void;

  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Computed
  getLastMessage: () => ChatMessage | undefined;
  getMessageCount: () => number;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const createChatStore = (initialState?: Partial<ChatState>) => {
  return createStore<ChatState>((set, get) => ({
    // Initial state
    messages: [],
    context: {
      scope: "repo",
      history: [],
    },
    isLoading: false,
    error: null,
    ...initialState,

    // Actions
    addMessage: (message) =>
      set((state) => ({
        messages: [
          ...state.messages,
          {
            ...message,
            id: generateId(),
            timestamp: new Date(),
          },
        ],
      })),

    updateMessage: (id, updates) =>
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === id ? { ...m, ...updates } : m
        ),
      })),

    removeMessage: (id) =>
      set((state) => ({
        messages: state.messages.filter((m) => m.id !== id),
      })),

    clearMessages: () => set({ messages: [] }),

    setContext: (context) =>
      set((state) => ({
        context: { ...state.context, ...context },
      })),

    setScope: (scope, scopePath) =>
      set((state) => ({
        context: { ...state.context, scope, scopePath },
      })),

    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),

    // Computed
    getLastMessage: () => {
      const messages = get().messages;
      return messages[messages.length - 1];
    },

    getMessageCount: () => get().messages.length,
  }));
};

// Context for SSR-safe store
export type ChatStore = ReturnType<typeof createChatStore>;

export const ChatStoreContext = createContext<ChatStore | null>(null);

export function ChatStoreProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<ChatStore>();
  if (!storeRef.current) {
    storeRef.current = createChatStore();
  }
  return (
    <ChatStoreContext.Provider value={storeRef.current}>
      {children}
    </ChatStoreContext.Provider>
  );
}

export function useChatStore<T>(selector: (state: ChatState) => T): T {
  const store = useContext(ChatStoreContext);
  if (!store) {
    throw new Error("useChatStore must be used within ChatStoreProvider");
  }
  return useStore(store, selector);
}
