from datetime import datetime, timezone

from app.services.supabase_service import supabase


def save_analysis_history(
    repo,
    analysis,
    detection,
    repo_url,
    user_id,
):
    quality = detection.get("quality", {})
    tech_stack = detection.get("tech_stack", {})
    security = detection.get("security", {})

    record = {
        "user_id": user_id,
        "repository": repo["repository"],
        "url": repo_url,
        "path": repo["path"],
        "score": quality.get("overall_score", 0),
        "grade": quality.get("grade", "Unknown"),
        "languages": tech_stack.get("languages", []),
        "tech_stack": tech_stack,
        "security": security,
        "total_files": analysis.get("total_files", 0),
        "total_folders": analysis.get("total_folders", 0),
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
        "full_analysis": {
            "repository": repo,
            "analysis": analysis,
            "tech_stack": tech_stack,
            "architecture": detection.get("architecture", []),
            "repository_features": detection.get(
                "repository_features", []
            ),
            "folders": detection.get("folders", []),
            "docker": detection.get("docker", {}),
            "cicd": detection.get("cicd", {}),
            "security": security,
            "quality": quality,
            "recommendations": detection.get(
                "recommendations", []
            ),
            "ai_summary": detection.get("ai_summary", {}),
            "license": detection.get("license", {}),
            "evidence": detection.get("evidence", {}),
        },
        "recommendations": detection.get("recommendations", []),
        "architecture": detection.get("architecture", []),
        "repository_features": detection.get(
            "repository_features", []
        ),
        "folders": detection.get("folders", []),
        "docker": detection.get("docker", {}),
        "cicd": detection.get("cicd", {}),
        "license": detection.get("license", {}),
        "quality": quality,
        "ai_summary": detection.get("ai_summary", {}),
        "evidence": detection.get("evidence", {}),
    }

    existing = (
        supabase.table("analysis_history")
        .select("id")
        .eq("user_id", user_id)
        .eq("url", repo_url)
        .limit(1)
        .execute()
    )

    if existing.data:
        analysis_id = existing.data[0]["id"]

        response = (
            supabase.table("analysis_history")
            .update(record)
            .eq("id", analysis_id)
            .eq("user_id", user_id)
            .execute()
        )
    else:
        response = (
            supabase.table("analysis_history")
            .insert(record)
            .execute()
        )

    if not response.data:
        raise RuntimeError("Failed to save analysis history")

    saved = response.data[0]

    return {
        "id": saved["id"],
        **{
            key: value
            for key, value in record.items()
            if key != "user_id"
        },
    }


def get_analysis_history(user_id):
    response = (
        supabase.table("analysis_history")
        .select("*")
        .eq("user_id", user_id)
        .order("analyzed_at", desc=True)
        .execute()
    )

    return response.data or []


def get_analysis_by_id(analysis_id, user_id):
    response = (
        supabase.table("analysis_history")
        .select("*")
        .eq("id", analysis_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )

    if not response.data:
        return None

    return response.data[0]


def clear_analysis_history(user_id):
    (
        supabase.table("analysis_history")
        .delete()
        .eq("user_id", user_id)
        .execute()
    )