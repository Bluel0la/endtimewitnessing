import secrets
from fastapi import Header, HTTPException, Response, status
from app.config import get_settings


def no_cache(response: Response):
    response.headers["Cache-Control"] = "no-store"


def require_editor(x_api_key: str | None = Header(None)) -> str:
    key = get_settings().api_key
    if not key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin access requires a configured API_KEY",
        )
    if not x_api_key or not secrets.compare_digest(x_api_key, key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing X-API-Key header",
        )
    return x_api_key
