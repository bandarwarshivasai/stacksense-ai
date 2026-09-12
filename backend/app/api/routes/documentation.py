from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies import get_current_user
from app.services.dashboard_service import get_analysis_by_id
from app.services.documentation_service import generate_documentation
from app.services.supabase_service import supabase


router = APIRouter(
    prefix="/documentation",
    tags=["Documentation"],
)


DEFAULT_GENERATE_DOCUMENTATION = True


def get_documentation_preference(
    user_id: str,
) -> bool:
    """
    Read the Generate documentation preference
    for the authenticated user from Supabase.
    """

    response = (
        supabase
        .table("user_settings")
        .select("analysis")
        .eq("user_id", user_id)
        .execute()
    )

    rows = response.data or []

    if not rows:
        return DEFAULT_GENERATE_DOCUMENTATION

    analysis_settings = rows[0].get(
        "analysis",
        {},
    )

    if not isinstance(analysis_settings, dict):
        return DEFAULT_GENERATE_DOCUMENTATION

    return analysis_settings.get(
        "Generate documentation",
        DEFAULT_GENERATE_DOCUMENTATION,
    )


@router.get("/{analysis_id}")
def get_documentation(
    analysis_id: str,
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["id"]

    record = get_analysis_by_id(
        user_id=user_id,
        analysis_id=analysis_id,
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found",
        )

    generate_docs = get_documentation_preference(
        user_id,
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