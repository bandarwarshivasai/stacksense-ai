from app.services.pipeline.analysis_pipeline import AnalysisPipeline


def detect_tech_stack(repo_path, user_id=None):
    """
    Run the complete repository analysis pipeline.
    """
    pipeline = AnalysisPipeline(
        repo_path,
        user_id=user_id,
    )
    return pipeline.run()