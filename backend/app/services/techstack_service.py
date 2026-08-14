from app.services.pipeline.analysis_pipeline import AnalysisPipeline


def detect_tech_stack(repo_path):
    """
    Run the complete repository analysis pipeline.
    """
    pipeline = AnalysisPipeline(repo_path)
    return pipeline.run()