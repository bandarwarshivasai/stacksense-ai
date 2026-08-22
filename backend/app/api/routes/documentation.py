from fastapi import APIRouter, HTTPException

from app.services.dashboard_service import get_analysis_by_id
from app.services.documentation_service import generate_documentation


router = APIRouter(
    prefix="/documentation",
    tags=["Documentation"],
)


@router.get("/{analysis_id}")
def get_documentation(analysis_id: str):
    record = get_analysis_by_id(analysis_id)

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found",
        )

    documentation = generate_documentation(record)

    return {
        "success": True,
        "documentation": documentation,
    }