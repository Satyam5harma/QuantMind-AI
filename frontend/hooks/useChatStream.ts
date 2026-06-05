"use client";

import { useCallback, useRef, useState } from "react";
import type { ApiMessage } from "@/lib/api";
import { streamChat } from "@/lib/api";

interface UseChatStreamOptions {
  model: string;
  preset: string;
  systemPrompt?: string;
}

export function useChatStream({
  model,
  preset,
  systemPrompt,
}: UseChatStreamOptions) {
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isStreaming) return;

      setError(null);
      const userMessage: ApiMessage = { role: "user", content: trimmed };
      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setStreamingContent("");
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;
      let accumulated = "";

      try {
        await streamChat({
          model,
          messages: nextMessages,
          preset,
          systemPrompt,
          signal: controller.signal,
          onToken: (token) => {
            accumulated += token;
            setStreamingContent(accumulated);
          },
          onError: (err) => setError(err),
        });

        if (accumulated) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: accumulated },
          ]);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError((err as Error).message || "Stream failed");
        }
      } finally {
        setStreamingContent("");
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [isStreaming, messages, model, preset, systemPrompt]
  );

  const setHistory = useCallback((history: ApiMessage[]) => {
    stop();
    setMessages(history);
    setStreamingContent("");
    setError(null);
  }, [stop]);

  const clearMessages = useCallback(() => {
    stop();
    setMessages([]);
    setStreamingContent("");
    setError(null);
  }, [stop]);

  return {
    messages,
    streamingContent,
    isStreaming,
    error,
    sendMessage,
    stop,
    setHistory,
    clearMessages,
  };
}
