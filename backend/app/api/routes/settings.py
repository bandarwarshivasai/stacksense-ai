from fastapi import APIRouter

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


@router.delete("/history")
def clear_history():
    clear_analysis_history()
    clear_conversations()

    return {
        "success": True,
        "message": "Analysis history and conversations cleared.",
    }