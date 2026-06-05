import json
from typing import Any

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.config import settings
from app.prompts.system import HIGHLIGHT_MODELS, get_system_prompt
from app.services.ollama import (
    OllamaConnectionError,
    ensure_reachable,
    list_models,
    stream_chat,
)

router = APIRouter(prefix="/api", tags=["chat"])


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    model: str = Field(default_factory=lambda: settings.DEFAULT_MODEL)
    messages: list[ChatMessage]
    system_prompt: str | None = None
    preset: str | None = None


def _is_highlighted(model_name: str) -> bool:
    name_lower = model_name.lower()
    return any(highlight in name_lower for highlight in HIGHLIGHT_MODELS)


@router.get("/models")
async def get_models() -> dict[str, Any]:
    try:
        data = await list_models()
    except OllamaConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    models = data.get("models", [])
    enriched = []
    for model in models:
        name = model.get("name", "")
        enriched.append({**model, "highlighted": _is_highlighted(name)})

    return {"models": enriched}


@router.post("/chat/stream")
async def chat_stream(request: ChatRequest) -> StreamingResponse:
    try:
        await ensure_reachable()
    except OllamaConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    system_content = get_system_prompt(
        preset=request.preset,
        custom=request.system_prompt,
    )

    messages = [{"role": "system", "content": system_content}]
    messages.extend(msg.model_dump() for msg in request.messages)

    async def event_generator():
        try:
            async for token in stream_chat(request.model, messages):
                payload = json.dumps({"token": token})
                yield f"data: {payload}\n\n"
            yield "data: [DONE]\n\n"
        except OllamaConnectionError as exc:
            error_payload = json.dumps({"error": str(exc)})
            yield f"data: {error_payload}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
