import json
from pathlib import Path

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.dashboard_service import (
    clear_analysis_history,
)
from app.services.conversation_store import (
    clear_conversations,
)


router = APIRouter(
    prefix="/settings",
    tags=["Settings"],
)


SETTINGS_PATH = (
    Path(__file__).resolve().parents[3]
    / "data"
    / "settings.json"
)


DEFAULT_SETTINGS = {
    "analysis": {
        "Deep security scan": True,
        "Generate documentation": True,
        "Detect architecture patterns": True,
        "Include test coverage signals": False,
    },
    "notifications": {
        "Analysis complete": True,
        "Weekly summary email": True,
        "New security vulnerabilities": True,
        "Product updates": False,
    },
}


class SettingsRequest(BaseModel):
    analysis: dict[str, bool] | None = None
    notifications: dict[str, bool] | None = None


def _read_settings() -> dict:
    SETTINGS_PATH.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    if not SETTINGS_PATH.exists():
        _write_settings(DEFAULT_SETTINGS)
        return DEFAULT_SETTINGS.copy()

    try:
        with SETTINGS_PATH.open(
            "r",
            encoding="utf-8",
        ) as file:
            data = json.load(file)

        return {
            "analysis": {
                **DEFAULT_SETTINGS["analysis"],
                **data.get("analysis", {}),
            },
            "notifications": {
                **DEFAULT_SETTINGS["notifications"],
                **data.get("notifications", {}),
            },
        }

    except (json.JSONDecodeError, OSError):
        _write_settings(DEFAULT_SETTINGS)
        return DEFAULT_SETTINGS.copy()


def _write_settings(settings: dict) -> None:
    SETTINGS_PATH.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    with SETTINGS_PATH.open(
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(
            settings,
            file,
            indent=2,
        )


@router.get("/preferences")
def get_preferences():
    return {
        "success": True,
        "settings": _read_settings(),
    }


@router.put("/preferences")
def update_preferences(
    request: SettingsRequest,
):
    current = _read_settings()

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

    _write_settings(current)

    return {
        "success": True,
        "settings": current,
    }


@router.delete("/history")
def clear_history():
    clear_analysis_history()
    clear_conversations()

    return {
        "success": True,
        "message": "Analysis history and conversations cleared.",
    }