"use client";

import { useState, useCallback, useEffect } from "react";
import { Key, ExternalLink, Check, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/stores";
import { initGeminiClient } from "@/lib/gemini";

const API_KEY_STORAGE_KEY = "repoatlas_gemini_api_key";

export function ApiKeyModal() {
  const open = useUIStore((s) => s.apiKeyModalOpen);
  const setOpen = useUIStore((s) => s.setApiKeyModalOpen);
  const setApiKey = useUIStore((s) => s.setApiKey);
  const currentApiKey = useUIStore((s) => s.apiKey);

  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Load saved API key on mount (localStorage or env)
  useEffect(() => {
    // First check localStorage
    const saved = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (saved) {
      setApiKey(saved);
      initGeminiClient(saved);
      return;
    }

    // Then check env variable
    const envKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (envKey) {
      setApiKey(envKey);
      initGeminiClient(envKey);
      localStorage.setItem(API_KEY_STORAGE_KEY, envKey);
    }
  }, [setApiKey]);

  const handleSave = useCallback(() => {
    const key = inputValue.trim();
    if (!key) {
      setError("Please enter an API key");
      return;
    }

    // Basic format check
    if (key.length < 30) {
      setError("API key seems too short. Please check your key.");
      return;
    }

    setError(null);

    // Save to localStorage and state
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
    setApiKey(key);
    initGeminiClient(key);
    setSuccess(true);

    // Close modal after short delay
    setTimeout(() => {
      setOpen(false);
      setSuccess(false);
      setInputValue("");
    }, 800);
  }, [inputValue, setApiKey, setOpen]);

  const handleRemove = useCallback(() => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setApiKey(null);
    setInputValue("");
    setSuccess(false);
  }, [setApiKey]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Gemini API Key
          </DialogTitle>
          <DialogDescription>
            Enter your Gemini API key to enable AI-powered analysis.
            Your key is stored locally in your browser.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Instructions */}
          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="font-medium mb-2">How to get an API key:</p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Go to Google AI Studio</li>
              <li>Sign in with your Google account</li>
              <li>Click &quot;Get API Key&quot; → &quot;Create API Key&quot;</li>
              <li>Copy and paste the key below</li>
            </ol>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline mt-2"
            >
              Open Google AI Studio
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Current status */}
          {currentApiKey && !inputValue && (
            <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950 p-3">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                <Check className="h-4 w-4" />
                <span className="text-sm">API key is set ({currentApiKey.slice(0, 10)}...)</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleRemove}>
                Remove
              </Button>
            </div>
          )}

          {/* Input */}
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="AIzaSy..."
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setError(null);
                setSuccess(false);
              }}
            />
            {error && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {error}
              </p>
            )}
            {success && (
              <p className="text-sm text-green-600 flex items-center gap-1">
                <Check className="h-4 w-4" />
                API key saved!
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!inputValue.trim()}>
            Save API Key
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
