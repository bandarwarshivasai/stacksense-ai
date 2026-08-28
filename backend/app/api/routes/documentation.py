import json
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.services.dashboard_service import get_analysis_by_id
from app.services.documentation_service import generate_documentation


router = APIRouter(
    prefix="/documentation",
    tags=["Documentation"],
)


SETTINGS_PATH = (
    Path(__file__).resolve().parents[3]
    / "data"
    / "settings.json"
)


def get_documentation_preference() -> bool:
    """
    Read the Generate documentation preference
    from the shared settings.json file.
    """

    default_value = True

    try:
        if not SETTINGS_PATH.exists():
            return default_value

        with SETTINGS_PATH.open(
            "r",
            encoding="utf-8",
        ) as file:
            settings = json.load(file)

        return settings.get(
            "analysis",
            {},
        ).get(
            "Generate documentation",
            default_value,
        )

    except (
        json.JSONDecodeError,
        OSError,
    ):
        return default_value


@router.get("/{analysis_id}")
def get_documentation(
    analysis_id: str,
):
    record = get_analysis_by_id(
        analysis_id
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found",
        )

    generate_docs = (
        get_documentation_preference()
    )

    if not generate_docs:
        return {
            "success": True,
            "enabled": False,
            "documentation": None,
            "message": (
                "Documentation generation is "
                "disabled in Settings."
            ),
        }

    documentation = generate_documentation(
        record
    )

    return {
        "success": True,
        "enabled": True,
        "documentation": documentation,
    }