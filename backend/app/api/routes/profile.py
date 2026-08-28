from collections import Counter
from fastapi import APIRouter

from app.services.dashboard_service import get_analysis_history
from app.services.conversation_store import get_conversations


router = APIRouter(
    prefix="/profile",
    tags=["Profile"],
)


@router.get("/")
def get_profile():
    analyses = get_analysis_history()
    conversations = get_conversations()

    repositories_analyzed = len(analyses)

    scores = [
        float(item.get("score", 0))
        for item in analyses
        if item.get("score") is not None
    ]

    average_score = (
        round(sum(scores) / len(scores))
        if scores
        else 0
    )

    ai_queries = 0

    for conversation in conversations:
        messages = conversation.get("messages", [])

        ai_queries += sum(
            1
            for message in messages
            if message.get("role") == "user"
        )

    languages = Counter()

    for analysis in analyses:
        for language in analysis.get("languages", []):
            languages[language] += 1

    return {
        "success": True,
        "statistics": {
            "repositories_analyzed": repositories_analyzed,
            "ai_queries": ai_queries,
            "average_score": average_score,
        },
        "analyzed_repositories": analyses,
        "languages": dict(languages),
    }