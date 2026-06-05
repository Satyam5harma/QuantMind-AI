import json
from collections.abc import AsyncGenerator
from typing import Any

import httpx

from app.config import settings


class OllamaConnectionError(Exception):
    pass


async def ensure_reachable() -> None:
    url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/tags"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(url)
            response.raise_for_status()
    except (httpx.ConnectError, httpx.TimeoutException) as exc:
        raise OllamaConnectionError("Unable to connect to Ollama") from exc
    except httpx.HTTPStatusError as exc:
        raise OllamaConnectionError(f"Ollama returned status {exc.response.status_code}") from exc


async def list_models() -> dict[str, Any]:
    url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/tags"
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            return response.json()
    except (httpx.ConnectError, httpx.TimeoutException) as exc:
        raise OllamaConnectionError("Unable to connect to Ollama") from exc
    except httpx.HTTPStatusError as exc:
        raise OllamaConnectionError(f"Ollama returned status {exc.response.status_code}") from exc


async def stream_chat(
    model: str,
    messages: list[dict[str, str]],
) -> AsyncGenerator[str, None]:
    url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat"
    payload = {
        "model": model,
        "messages": messages,
        "stream": True,
    }

    try:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream("POST", url, json=payload) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if not line.strip():
                        continue
                    try:
                        chunk = json.loads(line)
                    except json.JSONDecodeError:
                        continue

                    content = chunk.get("message", {}).get("content")
                    if content:
                        yield content

                    if chunk.get("done"):
                        break
    except (httpx.ConnectError, httpx.TimeoutException) as exc:
        raise OllamaConnectionError("Unable to connect to Ollama") from exc
    except httpx.HTTPStatusError as exc:
        raise OllamaConnectionError(f"Ollama returned status {exc.response.status_code}") from exc
