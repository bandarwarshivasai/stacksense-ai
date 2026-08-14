from fastapi import APIRouter

from app.services.dashboard_service import get_analysis_history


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