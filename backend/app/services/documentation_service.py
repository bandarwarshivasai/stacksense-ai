def generate_documentation(record: dict) -> dict:
    full_analysis = record.get("full_analysis", {})

    repository = full_analysis.get("repository", {})
    analysis = full_analysis.get("analysis", {})
    tech_stack = full_analysis.get("tech_stack", {})
    architecture = full_analysis.get("architecture", [])
    repository_features = full_analysis.get("repository_features", [])
    folders = full_analysis.get("folders", [])
    docker = full_analysis.get("docker", {})
    cicd = full_analysis.get("cicd", {})
    security = full_analysis.get("security", {})
    quality = full_analysis.get("quality", {})
    recommendations = full_analysis.get("recommendations", [])
    ai_summary = full_analysis.get("ai_summary", {})
    license_info = full_analysis.get("license", {})

    return {
    "title": repository.get(
        "repository",
        record.get("repository", "Repository"),
    ),
    "url": record.get("url") or repository.get("url"),
    "overview": ai_summary.get(
        "summary",
        "No AI summary is available for this repository.",
    ),
    "technology_stack": tech_stack,
    "architecture": architecture,
    "features": repository_features,
    "folders": folders,
    "docker": docker,
    "cicd": cicd,
    "security": security,
    "quality": quality,
    "recommendations": recommendations,
    "license": license_info,
    "evidence": full_analysis.get("evidence", {}),
    "analysis": analysis,
    "total_files": record.get("total_files") or analysis.get("total_files"),
    "total_folders": record.get("total_folders") or analysis.get("total_folders"),
}