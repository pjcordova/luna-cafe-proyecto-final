"""Configuración centralizada de Luna Café mediante variables de entorno."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def get_db_path() -> Path:
    """Devuelve la ruta al archivo SQLite, asegurando que su carpeta exista."""
    raw_path = os.getenv("DB_PATH", str(BASE_DIR / "data" / "luna_cafe.db"))
    db_path = Path(raw_path)
    if not db_path.is_absolute():
        db_path = BASE_DIR / db_path
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return db_path


def get_openai_api_key() -> str | None:
    """Obtiene la API Key de OpenAI desde variables de entorno."""
    key = os.getenv("OPENAI_API_KEY", "").strip()
    if not key or key == "sk-tu-api-key-aqui":
        return None
    return key


def get_openai_model() -> str:
    """Obtiene el modelo de OpenAI configurado."""
    return os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"


def get_openai_base_url() -> str | None:
    """Obtiene un endpoint compatible con OpenAI (ej. Groq, Gemini u Ollama local)."""
    url = os.getenv("OPENAI_BASE_URL", "").strip()
    return url or None


def get_ai_provider_label() -> dict[str, str]:
    """Detecta el proveedor de IA activo (Groq, OpenAI u otro) a partir de OPENAI_BASE_URL."""
    base_url = get_openai_base_url() or ""
    model = get_openai_model()
    if "groq.com" in base_url:
        provider = "Groq"
    elif "openai.com" in base_url or not base_url:
        provider = "OpenAI"
    else:
        provider = "Personalizado"
    return {"provider": provider, "model": model, "base_url": base_url or "https://api.openai.com/v1"}


def get_smtp_config() -> dict[str, Any] | None:
    """Obtiene la configuración SMTP para el reporte diario. None si falta algún dato."""
    host = os.getenv("SMTP_HOST", "").strip()
    username = os.getenv("SMTP_USERNAME", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip()
    to_raw = os.getenv("REPORT_EMAIL_TO", "").strip()
    if not host or not username or not password or not to_raw:
        return None

    to_emails = [addr.strip() for addr in to_raw.split(",") if addr.strip()]
    if not to_emails:
        return None

    port_raw = os.getenv("SMTP_PORT", "587").strip() or "587"
    try:
        port = int(port_raw)
    except ValueError:
        port = 587

    return {
        "host": host,
        "port": port,
        "username": username,
        "password": password,
        "from_email": os.getenv("SMTP_FROM_EMAIL", "").strip() or username,
        "to_emails": to_emails,
    }


def get_telegram_config() -> dict[str, str] | None:
    """Obtiene la configuración del bot de Telegram para el reporte diario. None si falta algún dato."""
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not bot_token or not chat_id:
        return None
    return {"bot_token": bot_token, "chat_id": chat_id}
