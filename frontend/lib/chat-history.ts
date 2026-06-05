import type { ApiMessage } from "./api";

export interface ChatSession {
  id: string;
  title: string;
  model: string;
  preset: string;
  messages: ApiMessage[];
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = "quantmind-chat-history";

export function loadSessions(): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ChatSession[];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

export function createSession(model: string, preset: string): ChatSession {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: "New chat",
    model,
    preset,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function deriveTitle(messages: ApiMessage[]): string {
  const firstUser = messages.find((m) => m.role === "user");
  if (!firstUser) return "New chat";
  const text = firstUser.content.trim();
  return text.length > 40 ? `${text.slice(0, 40)}…` : text;
}
