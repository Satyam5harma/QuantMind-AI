const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface ApiMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface OllamaModel {
  name: string;
  model?: string;
  size?: number;
  modified_at?: string;
  highlighted?: boolean;
}

export interface ChatStreamOptions {
  model: string;
  messages: ApiMessage[];
  preset?: string;
  systemPrompt?: string;
  signal?: AbortSignal;
  onToken: (token: string) => void;
  onError?: (error: string) => void;
  onDone?: () => void;
}

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_URL}/api/health`);
  if (!res.ok) throw new Error("Health check failed");
  return res.json();
}

export async function fetchModels(): Promise<OllamaModel[]> {
  const res = await fetch(`${API_URL}/api/models`);
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Failed to fetch models");
  }
  const data = await res.json();
  return data.models ?? [];
}

export async function streamChat({
  model,
  messages,
  preset,
  systemPrompt,
  signal,
  onToken,
  onError,
  onDone,
}: ChatStreamOptions): Promise<void> {
  const res = await fetch(`${API_URL}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      preset: preset || undefined,
      system_prompt: systemPrompt || undefined,
    }),
    signal,
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Chat request failed");
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") {
        onDone?.();
        return;
      }
      try {
        const parsed = JSON.parse(data) as { token?: string; error?: string };
        if (parsed.error) {
          onError?.(parsed.error);
          return;
        }
        if (parsed.token) onToken(parsed.token);
      } catch {
        // skip malformed chunks
      }
    }
  }

  onDone?.();
}
