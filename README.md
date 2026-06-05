# QuantMind AI

QuantMind AI is a GPT-style AI assistant powered by locally hosted large language models through Ollama.

Built with Next.js and FastAPI, the platform delivers real-time streaming conversations, model switching, prompt presets, custom system prompts, and persistent chat history through a modern web interface.

QuantMind AI demonstrates local LLM deployment, full-stack AI application development, and real-time inference without relying on cloud-hosted AI services.

## Architecture

```
QuantMind 2/
├── backend/          FastAPI + Ollama streaming (SSE)
├── frontend/         Next.js App Router + Tailwind + shadcn/ui
└── scripts/          Dev startup helpers
```

## Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **Ollama** running locally with at least one model pulled:

```bash
ollama pull phi3
ollama pull tinyllama
```

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- FastAPI
- Python
- Server-Sent Events (SSE)

### AI
- Ollama
- Phi-3
- TinyLlama

## Screenshots

### Code Preset

![Code Preset](screenshots/prompt-preset-code.png.png)

### Explain Preset

![Explain Preset](screenshots/prompt-preset-explain.png.png)

### Model Switching

![Model Switching](screenshots/model-switcher.png.png)

## Quick start

### Option 1: Dev scripts (recommended)

**Windows (PowerShell):**

```powershell
.\scripts\dev.ps1
```

**macOS / Linux:**

```bash
chmod +x scripts/dev.sh
./scripts/dev.sh
```

This starts the backend on `http://localhost:8000` and the frontend on `http://localhost:3000`.

NOTE : IF THE PORT 8000 IS OCCUPIED, PLEASE USE 8001

### Option 2: Manual setup

**Backend**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # optional — defaults work for local dev
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend**

```bash
cd frontend
npm install
cp .env.example .env.local   # optional
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Location | Default | Description |
|----------|----------|---------|-------------|
| `OLLAMA_BASE_URL` | backend `.env` | `http://localhost:11434` | Ollama API base URL |
| `CORS_ORIGINS` | backend `.env` | `http://localhost:3000` | Allowed frontend origins (comma-separated) |
| `DEFAULT_MODEL` | backend `.env` | `phi3` | Default Ollama model |
| `NEXT_PUBLIC_API_URL` | frontend `.env.local` | `http://localhost:8000` | Backend API URL |

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/models` | List Ollama models (phi3/tinyllama highlighted) |
| `POST` | `/api/chat/stream` | SSE chat stream (`data: {"token":"..."}` then `data: [DONE]`) |

### Chat request body

```json
{
  "model": "phi3",
  "messages": [{ "role": "user", "content": "Hello" }],
  "preset": "default",
  "system_prompt": null
}
```

**Presets:** `default`, `code`, `explain`

## Features

- Token-by-token SSE streaming from Ollama
- Model switcher (phi3 / tinyllama highlighted)
- Prompt presets and custom system prompt (settings sheet)
- Chat history persisted in browser `localStorage`
- Markdown rendering with GFM support
- Dark theme UI (shadcn/ui)

## Production build

```bash
cd frontend && npm run build && npm start
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000
```
