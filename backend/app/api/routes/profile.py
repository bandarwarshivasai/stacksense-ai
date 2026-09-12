from collections import Counter
from datetime import datetime

from fastapi import APIRouter, Depends

from app.api.dependencies import get_current_user
from app.services.dashboard_service import get_analysis_history
from app.services.conversation_store import (
    get_conversations,
    get_conversation,
)


router = APIRouter(
    prefix="/profile",
    tags=["Profile"],
)


def _format_when(timestamp: str | None) -> str:
    if not timestamp:
        return ""

    try:
        dt = datetime.fromisoformat(
            timestamp.replace("Z", "+00:00")
        )

        now = datetime.now(dt.tzinfo)

        seconds = max(
            0,
            int((now - dt).total_seconds()),
        )

        if seconds < 60:
            return "just now"

        minutes = seconds // 60

        if minutes < 60:
            return f"{minutes}m ago"

        hours = minutes // 60

        if hours < 24:
            return f"{hours}h ago"

        days = hours // 24

        if days == 1:
            return "1d ago"

        return f"{days}d ago"

    except (ValueError, TypeError):
        return ""


def _count_security_findings(analysis: dict) -> int:
    security = analysis.get("security", {})

    if not isinstance(security, dict):
        return 0

    total = security.get("total_findings")

    if isinstance(total, (int, float)):
        return int(total)

    findings = security.get("findings")

    if isinstance(findings, list):
        return len(findings)

    vulnerabilities = security.get("vulnerabilities")

    if isinstance(vulnerabilities, list):
        return len(vulnerabilities)

    return 0


def _has_documentation(analysis: dict) -> bool:
    full_analysis = analysis.get("full_analysis", {})

    if not isinstance(full_analysis, dict):
        return False

    documentation = full_analysis.get("documentation")

    if documentation:
        return True

    return bool(
        full_analysis.get("documentation_generated")
        or full_analysis.get("docs")
    )


def _count_architectures(analysis: dict) -> int:
    full_analysis = analysis.get("full_analysis", {})

    if not isinstance(full_analysis, dict):
        return 0

    architecture = full_analysis.get("architecture", [])

    if isinstance(architecture, list):
        return len(architecture)

    if isinstance(architecture, dict):
        return len(architecture)

    return 0


def _build_achievements(
    analyses: list[dict],
    ai_queries: int,
) -> list[dict]:
    security_findings = sum(
        _count_security_findings(item)
        for item in analyses
    )

    architecture_count = sum(
        _count_architectures(item)
        for item in analyses
    )

    documentation_count = sum(
        1
        for item in analyses
        if _has_documentation(item)
    )

    perfect_score_count = sum(
        1
        for item in analyses
        if float(item.get("score", 0) or 0) >= 90
    )

    return [
        {
            "id": "first-analysis",
            "title": "First Analysis",
            "desc": "Analyzed your first repository",
            "earned": len(analyses) >= 1,
        },
        {
            "id": "security-sentinel",
            "title": "Security Sentinel",
            "desc": "Resolved 25 security findings",
            "earned": security_findings >= 25,
        },
        {
            "id": "conversationalist",
            "title": "Conversationalist",
            "desc": "1,000 AI queries sent",
            "earned": ai_queries >= 1000,
        },
        {
            "id": "architect",
            "title": "Architect",
            "desc": "Mapped 10 architectures",
            "earned": architecture_count >= 10,
        },
        {
            "id": "documentarian",
            "title": "Documentarian",
            "desc": "Generated 50 documents",
            "earned": documentation_count >= 50,
        },
        {
            "id": "perfect-score",
            "title": "Perfect Score",
            "desc": "Reach an A+ on 5 repositories",
            "earned": perfect_score_count >= 5,
        },
    ]


def _build_activity(
    analyses: list[dict],
    conversations: list[dict],
    user_id: str,
) -> list[dict]:
    activities = []

    for analysis in analyses:
        repository = analysis.get(
            "repository",
            "Unknown repository",
        )

        score = analysis.get("score", 0)
        grade = analysis.get("grade", "Unknown")
        analyzed_at = analysis.get("analyzed_at")

        activities.append(
            {
                "id": f"analysis-{analysis.get('id', repository)}",
                "title": "Analysis completed",
                "detail": (
                    f"{repository} scored "
                    f"{score} ({grade})"
                ),
                "when": _format_when(analyzed_at),
                "timestamp": analyzed_at or "",
            }
        )

    for conversation in conversations:
        conversation_id = conversation.get("id")

        full_conversation = (
            get_conversation(
                user_id=user_id,
                conversation_id=conversation_id,
            )
            if conversation_id
            else None
        )

        if full_conversation is None:
            continue

        messages = full_conversation.get(
            "messages",
            [],
        )

        user_messages = sum(
            1
            for message in messages
            if message.get("role") == "user"
        )

        if user_messages == 0:
            continue

        repository_key = conversation.get(
            "repository_key",
            "repository",
        )

        updated_at = conversation.get(
            "updated_at"
        )

        activities.append(
            {
                "id": f"chat-{conversation_id}",
                "title": "AI chat session",
                "detail": (
                    f"{user_messages} questions about "
                    f"{repository_key}"
                ),
                "when": _format_when(updated_at),
                "timestamp": updated_at or "",
            }
        )

    activities.sort(
        key=lambda item: item.get(
            "timestamp",
            "",
        ),
        reverse=True,
    )

    return [
        {
            "id": item["id"],
            "title": item["title"],
            "detail": item["detail"],
            "when": item["when"],
        }
        for item in activities[:10]
    ]


@router.get("/")
def get_profile(
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["id"]

    analyses = get_analysis_history(user_id)
    conversations = get_conversations(user_id)

    repositories_analyzed = len(analyses)

    scores = [
        float(item.get("score", 0) or 0)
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
        conversation_id = conversation.get("id")

        if not conversation_id:
            continue

        full_conversation = get_conversation(
            user_id=user_id,
            conversation_id=conversation_id,
        )

        if full_conversation is None:
            continue

        messages = full_conversation.get(
            "messages",
            [],
        )

        ai_queries += sum(
            1
            for message in messages
            if message.get("role") == "user"
        )

    languages = Counter()

    for analysis in analyses:
        for language in analysis.get(
            "languages",
            [],
        ):
            languages[language] += 1

    achievements = _build_achievements(
        analyses=analyses,
        ai_queries=ai_queries,
    )

    activity = _build_activity(
        analyses=analyses,
        conversations=conversations,
        user_id=user_id,
    )

    return {
        "success": True,

        "statistics": {
            "repositories_analyzed": repositories_analyzed,
            "ai_queries": ai_queries,
            "average_score": average_score,
        },

        "analyzed_repositories": analyses,

        "languages": dict(languages),

        "achievements": achievements,

        "activity": activity,
    }