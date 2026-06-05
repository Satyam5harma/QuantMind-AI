"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "./ChatMessage";
import type { ApiMessage } from "@/lib/api";

interface ChatMessagesProps {
  messages: ApiMessage[];
  streamingContent?: string;
  isStreaming?: boolean;
}

export function ChatMessages({
  messages,
  streamingContent,
  isStreaming,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const showEmpty = messages.length === 0 && !streamingContent;

  return (
    <ScrollArea className="flex-1">
      <div className="mx-auto max-w-3xl">
        {showEmpty && (
          <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
            <h2 className="text-2xl font-semibold">QuantMind</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Local AI chat powered by Ollama. Ask about quantitative finance,
              data analysis, or anything else.
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatMessage key={`${msg.role}-${i}`} message={msg} />
        ))}
        {streamingContent && (
          <ChatMessage
            message={{ role: "assistant", content: streamingContent }}
            isStreaming={isStreaming}
          />
        )}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
