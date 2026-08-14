from fastapi import APIRouter, HTTPException

from app.services.dashboard_service import (
    get_analysis_history,
    get_analysis_by_id,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/")
def get_dashboard():
    history = get_analysis_history()

    return {
        "success": True,
        "analyses": history
    }


@router.get("/{analysis_id}")
def get_analysis(analysis_id: str):
    record = get_analysis_by_id(analysis_id)

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found",
        )

    return {
        "success": True,
        "analysis": record,
    }