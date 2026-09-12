from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies import get_current_user
from app.services.dashboard_service import (
    get_analysis_history,
    get_analysis_by_id,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/")
def get_dashboard(
    current_user: dict = Depends(get_current_user),
):
    history = get_analysis_history(current_user["id"])

    return {
        "success": True,
        "analyses": history,
    }


@router.get("/{analysis_id}")
def get_analysis(
    analysis_id: str,
    current_user: dict = Depends(get_current_user),
):
    record = get_analysis_by_id(
        analysis_id,
        current_user["id"],
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found",
        )

    return {
        "success": True,
        "analysis": record,
    }