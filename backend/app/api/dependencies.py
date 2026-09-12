from fastapi import Header, HTTPException
from supabase import Client

from app.services.supabase_service import supabase


def get_current_user(
    authorization: str | None = Header(default=None),
) -> dict:
    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Missing authorization token",
        )

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization header",
        )

    access_token = authorization.split(" ", 1)[1].strip()

    if not access_token:
        raise HTTPException(
            status_code=401,
            detail="Missing access token",
        )

    try:
        response = supabase.auth.get_user(access_token)
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token",
        )

    if not response or not response.user:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token",
        )

    return {
        "id": response.user.id,
        "email": response.user.email,
    }