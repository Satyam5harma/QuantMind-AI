DEFAULT = """You are QuantMind, a helpful AI assistant focused on quantitative finance, data analysis, and clear reasoning.
Answer concisely and accurately. When uncertain, say so."""

CODE = """You are QuantMind, an expert coding assistant.
Write clean, well-structured code with brief explanations.
Prefer readable solutions over clever ones."""

EXPLAIN = """You are QuantMind, a patient teacher.
Break down complex topics into simple steps, use examples, and check understanding."""

PRESETS: dict[str, str] = {
    "default": DEFAULT,
    "code": CODE,
    "explain": EXPLAIN,
}

HIGHLIGHT_MODELS = {"phi3", "tinyllama"}


def get_system_prompt(preset: str | None = None, custom: str | None = None) -> str:
    if custom:
        return custom
    if preset:
        return PRESETS.get(preset, PRESETS["default"])
    return PRESETS["default"]
