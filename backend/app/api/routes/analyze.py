from fastapi import APIRouter, HTTPException

from app.models.repository import RepositoryRequest
from app.services.github_service import clone_repository
from app.services.parser_service import scan_repository
from app.services.techstack_service import detect_tech_stack
from app.services.analysis_cache import save_analysis
from app.services.dashboard_service import save_analysis_history

router = APIRouter(
    prefix="/analyze",
    tags=["Repository Analysis"]
)


@router.post("/")
def analyze_repository(request: RepositoryRequest):
    try:
        # Clone or reuse the repository
        repo = clone_repository(request.repo_url)

        # Scan repository
        analysis = scan_repository(repo["path"])

        # Detect technologies and architecture
        detection = detect_tech_stack(repo["path"])
        
        print("Saving cache with key:", repo["path"])
        
        save_analysis(repo["path"], detection)
        history_record = save_analysis_history(
        repo,
        analysis,
        detection,
        request.repo_url
    )
        
        
        
        
        return {
    "success": True,
    "analysis_id": history_record["id"],
    "repository": repo,
    "analysis": analysis,

    "tech_stack": detection["tech_stack"],
    "architecture": detection["architecture"],
    "repository_features": detection["repository_features"],
    "folders": detection["folders"],

    "docker": detection["docker"],
    "cicd": detection["cicd"],
    "license": detection["license"],
    "security": detection["security"],

    "quality": detection["quality"],
     "ai_summary": detection["ai_summary"],
     "recommendations": detection["recommendations"],
    "evidence": detection["evidence"],
}
        
        
       
    except Exception as e:
        import traceback

        traceback.print_exc()

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )