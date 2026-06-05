"use client";

import { useCallback, useEffect, useState } from "react";
import { ChatInput } from "./ChatInput";
import { ChatMessages } from "./ChatMessages";
import { ChatSidebar } from "./ChatSidebar";
import { ModelSwitcher } from "./ModelSwitcher";
import { SettingsSheet } from "./SettingsSheet";
import { useChatStream } from "@/hooks/useChatStream";
import { fetchModels, type OllamaModel } from "@/lib/api";
import {
  createSession,
  deriveTitle,
  loadSessions,
  saveSessions,
  type ChatSession,
} from "@/lib/chat-history";
import { Brain } from "lucide-react";

export function ChatContainer() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [model, setModel] = useState("phi3");
  const [preset, setPreset] = useState("default");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const {
    messages,
    streamingContent,
    isStreaming,
    error,
    sendMessage,
    stop,
    setHistory,
    clearMessages,
  } = useChatStream({
    model,
    preset,
    systemPrompt: systemPrompt || undefined,
  });

  useEffect(() => {
    const stored = loadSessions();
    setSessions(stored);
    if (stored.length > 0) {
      const latest = [...stored].sort((a, b) => b.updatedAt - a.updatedAt)[0];
      setActiveId(latest.id);
      setModel(latest.model);
      setPreset(latest.preset);
      setHistory(latest.messages);
    } else {
      const session = createSession("phi3", "default");
      setSessions([session]);
      setActiveId(session.id);
    }
    setHydrated(true);
  }, [setHistory]);

  useEffect(() => {
    fetchModels()
      .then(setModels)
      .catch((err) =>
        setModelsError((err as Error).message || "Could not load models")
      );
  }, []);

  const persistSession = useCallback(
    (updatedMessages: typeof messages) => {
      if (!activeId) return;
      setSessions((prev) => {
        const next = prev.map((s) =>
          s.id === activeId
            ? {
                ...s,
                messages: updatedMessages,
                model,
                preset,
                title: deriveTitle(updatedMessages),
                updatedAt: Date.now(),
              }
            : s
        );
        saveSessions(next);
        return next;
      });
    },
    [activeId, model, preset]
  );

  useEffect(() => {
    if (!hydrated || isStreaming) return;
    persistSession(messages);
  }, [messages, isStreaming, hydrated, persistSession]);

  const handleNewChat = () => {
    const session = createSession(model, preset);
    setSessions((prev) => {
      const next = [session, ...prev];
      saveSessions(next);
      return next;
    });
    setActiveId(session.id);
    clearMessages();
  };

  const handleSelectSession = (id: string) => {
    const session = sessions.find((s) => s.id === id);
    if (!session) return;
    setActiveId(id);
    setModel(session.model);
    setPreset(session.preset);
    setHistory(session.messages);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveSessions(next);
      if (activeId === id) {
        if (next.length > 0) {
          const replacement = next[0];
          setActiveId(replacement.id);
          setModel(replacement.model);
          setPreset(replacement.preset);
          setHistory(replacement.messages);
        } else {
          const fresh = createSession(model, preset);
          saveSessions([fresh]);
          setActiveId(fresh.id);
          clearMessages();
          return [fresh];
        }
      }
      return next;
    });
  };

  const handleSend = async (content: string) => {
    await sendMessage(content);
  };

  return (
    <div className="flex h-screen">
      <ChatSidebar
        sessions={sessions}
        activeId={activeId}
        onSelect={handleSelectSession}
        onNew={handleNewChat}
        onDelete={handleDeleteSession}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            <h1 className="text-lg font-semibold">QuantMind</h1>
          </div>
          <div className="flex items-center gap-2">
            <ModelSwitcher
              models={models}
              value={model}
              onChange={setModel}
              disabled={isStreaming}
            />
            <SettingsSheet
              preset={preset}
              onPresetChange={setPreset}
              systemPrompt={systemPrompt}
              onSystemPromptChange={setSystemPrompt}
            />
          </div>
        </header>
        {(error || modelsError) && (
          <div className="border-b bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error || modelsError}
          </div>
        )}
        <ChatMessages
          messages={messages}
          streamingContent={streamingContent}
          isStreaming={isStreaming}
        />
        <ChatInput
          onSend={handleSend}
          onStop={stop}
          isStreaming={isStreaming}
          disabled={!hydrated}
        />
      </div>
    </div>
  );
}
