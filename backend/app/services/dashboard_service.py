import json
import os
from datetime import datetime, timezone
from uuid import uuid4


HISTORY_FILE = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
    "data",
    "analysis_history.json",
)


def _ensure_history_file():
    os.makedirs(os.path.dirname(HISTORY_FILE), exist_ok=True)

    if not os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "w", encoding="utf-8") as file:
            json.dump([], file, indent=2)


def _load_history():
    _ensure_history_file()

    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def _save_history(history):
    _ensure_history_file()

    with open(HISTORY_FILE, "w", encoding="utf-8") as file:
        json.dump(history, file, indent=2, default=str)


def save_analysis_history(repo, analysis, detection, repo_url):
    history = _load_history()

    record = {
        "id": str(uuid4()),
        "repository": repo["repository"],
        "url": repo_url,
        "path": repo["path"],
        "score": detection.get("quality", {}).get("overall_score", 0),
        "grade": detection.get("quality", {}).get("grade", "Unknown"),
        "languages": detection.get("tech_stack", {}).get("languages", []),
        "tech_stack": detection.get("tech_stack", {}),
        "security": detection.get("security", {}),
        "total_files": analysis.get("total_files", 0),
        "total_folders": analysis.get("total_folders", 0),
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
        "full_analysis": {
            "repository": repo,
            "analysis": analysis,
            "tech_stack": detection.get("tech_stack", {}),
            "architecture": detection.get("architecture", []),
            "repository_features": detection.get("repository_features", []),
            "folders": detection.get("folders", []),
            "docker": detection.get("docker", {}),
            "cicd": detection.get("cicd", {}),
            "security": detection.get("security", {}),
            "quality": detection.get("quality", {}),
            "recommendations": detection.get("recommendations", []),
            "ai_summary": detection.get("ai_summary", {}),
            "license": detection.get("license", {}),
            "evidence": detection.get("evidence", {}),
        },
    }

    matching_index = next(
        (
            index
            for index, item in enumerate(history)
            if item.get("url") == repo_url
            or item.get("repository") == repo["repository"]
        ),
        None,
    )

    if matching_index is not None:
        history[matching_index] = record
    else:
        history.append(record)

    _save_history(history)

    return record


def get_analysis_history():
    return _load_history()


def get_analysis_by_id(analysis_id):
    history = _load_history()

    for item in history:
        if item.get("id") == analysis_id:
            return item

    return None

def clear_analysis_history() -> None:
    _save_history([])