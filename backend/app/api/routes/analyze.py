from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder

from app.api.dependencies import get_current_user
from app.models.repository import RepositoryRequest
from app.services.github_service import clone_repository
from app.services.parser_service import scan_repository
from app.services.techstack_service import detect_tech_stack
from app.services.analysis_cache import save_analysis
from app.services.dashboard_service import save_analysis_history
from app.services.detectors.score_engine import TechnologyScore


router = APIRouter(
    prefix="/analyze",
    tags=["Repository Analysis"],
)


def _technology_score_encoder(value: TechnologyScore):
    return {
        "scores": dict(value.scores),
        "categories": dict(value.categories),
    }


@router.post("/")
def analyze_repository(
    request: RepositoryRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        repo = clone_repository(request.repo_url)
        analysis = scan_repository(repo["path"])
        detection = detect_tech_stack(
        repo["path"],
        user_id=current_user["id"],
    )

        # Convert custom TechnologyScore objects into
        # JSON-compatible dictionaries before storing/returning.
        detection_json = jsonable_encoder(
            detection,
            custom_encoder={
                TechnologyScore: _technology_score_encoder,
            },
        )

        print("Saving cache with key:", repo["path"])
        save_analysis(repo["path"], detection)

        history_record = save_analysis_history(
            repo,
            analysis,
            detection_json,
            request.repo_url,
            current_user["id"],
        )

        return {
            "success": True,
            "analysis_id": history_record["id"],
            "repository": repo,
            "analysis": analysis,
            "tech_stack": detection_json["tech_stack"],
            "architecture": detection_json["architecture"],
            "repository_features": detection_json[
                "repository_features"
            ],
            "folders": detection_json["folders"],
            "docker": detection_json["docker"],
            "cicd": detection_json["cicd"],
            "license": detection_json["license"],
            "security": detection_json["security"],
            "quality": detection_json["quality"],
            "ai_summary": detection_json["ai_summary"],
            "recommendations": detection_json["recommendations"],
            "evidence": detection_json["evidence"],
        }

    except Exception as e:
        import traceback

        traceback.print_exc()

        raise HTTPException(
            status_code=400,
            detail=str(e),
        )