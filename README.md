# QuantMind

Local AI chat application for quantitative finance and analysis, powered by [Ollama](https://ollama.com) and a Next.js frontend.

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
