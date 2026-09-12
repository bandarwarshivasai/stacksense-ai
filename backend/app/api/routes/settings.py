from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.api.dependencies import get_current_user
from app.services.dashboard_service import (
    clear_analysis_history,
)
from app.services.conversation_store import (
    clear_conversations,
)
from app.services.supabase_service import supabase


router = APIRouter(
    prefix="/settings",
    tags=["Settings"],
)


# ============================================================
# DEFAULT SETTINGS
# ============================================================

DEFAULT_ANALYSIS = {
    "Deep security scan": True,
    "Generate documentation": True,
    "Detect architecture patterns": True,
    "Include test coverage signals": False,
}


DEFAULT_NOTIFICATIONS = {
    "Analysis complete": True,
    "Weekly summary email": True,
    "New security vulnerabilities": True,
    "Product updates": False,
}


# ============================================================
# REQUEST MODEL
# ============================================================

class SettingsRequest(BaseModel):
    analysis: dict[str, bool] | None = None
    notifications: dict[str, bool] | None = None


# ============================================================
# FORMAT SETTINGS
# ============================================================

def _format_settings(data: dict) -> dict:
    return {
        "analysis": {
            **DEFAULT_ANALYSIS,
            **(data.get("analysis") or {}),
        },
        "notifications": {
            **DEFAULT_NOTIFICATIONS,
            **(data.get("notifications") or {}),
        },
    }


# ============================================================
# GET OR CREATE USER SETTINGS
# ============================================================

def _get_or_create_settings(
    user_id: str,
) -> dict:
    """
    Load settings for the authenticated user.

    If the user has no settings row yet, create the
    default row using an upsert so concurrent requests
    cannot cause a duplicate-key error.
    """

    response = (
        supabase
        .table("user_settings")
        .select(
            "user_id, analysis, notifications, "
            "created_at, updated_at"
        )
        .eq("user_id", user_id)
        .execute()
    )

    rows = response.data or []

    if rows:
        return _format_settings(rows[0])

    # --------------------------------------------------------
    # No row exists yet.
    #
    # Use upsert instead of insert so concurrent requests
    # cannot cause a duplicate primary-key error.
    # --------------------------------------------------------

    (
        supabase
        .table("user_settings")
        .upsert(
            {
                "user_id": user_id,
                "analysis": DEFAULT_ANALYSIS,
                "notifications": DEFAULT_NOTIFICATIONS,
            },
            on_conflict="user_id",
        )
        .execute()
    )

    # --------------------------------------------------------
    # Read the row again so we return the actual stored
    # settings.
    # --------------------------------------------------------

    final_response = (
        supabase
        .table("user_settings")
        .select(
            "user_id, analysis, notifications, "
            "created_at, updated_at"
        )
        .eq("user_id", user_id)
        .execute()
    )

    final_rows = final_response.data or []

    if not final_rows:
        raise RuntimeError(
            "Failed to load user settings"
        )

    return _format_settings(
        final_rows[0]
    )


# ============================================================
# GET PREFERENCES
# ============================================================

@router.get("/preferences")
def get_preferences(
    current_user: dict = Depends(
        get_current_user
    ),
):
    user_id = current_user["id"]

    settings = _get_or_create_settings(
        user_id
    )

    return {
        "success": True,
        "settings": settings,
    }


# ============================================================
# UPDATE PREFERENCES
# ============================================================

@router.put("/preferences")
def update_preferences(
    request: SettingsRequest,
    current_user: dict = Depends(
        get_current_user
    ),
):
    user_id = current_user["id"]

    current = _get_or_create_settings(
        user_id
    )

    if request.analysis is not None:
        current["analysis"] = {
            **current["analysis"],
            **request.analysis,
        }

    if request.notifications is not None:
        current["notifications"] = {
            **current["notifications"],
            **request.notifications,
        }

    (
        supabase
        .table("user_settings")
        .upsert(
            {
                "user_id": user_id,
                "analysis": current["analysis"],
                "notifications": current["notifications"],
                "updated_at": datetime.now(
                    timezone.utc
                ).isoformat(),
            },
            on_conflict="user_id",
        )
        .execute()
    )

    return {
        "success": True,
        "settings": current,
    }


# ============================================================
# CLEAR USER HISTORY
# ============================================================

@router.delete("/history")
def clear_history(
    current_user: dict = Depends(
        get_current_user
    ),
):
    user_id = current_user["id"]

    clear_analysis_history(
        user_id
    )

    clear_conversations(
        user_id
    )

    return {
        "success": True,
        "message": (
            "Analysis history and conversations "
            "cleared."
        ),
    }