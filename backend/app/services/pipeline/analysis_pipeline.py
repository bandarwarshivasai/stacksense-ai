from app.services.detectors.config_detector import detect_config
from app.services.detectors.dependency_detector import detect_dependencies
from app.services.detectors.folder_detector import detect_folder_structure
from app.services.detectors.score_engine import TechnologyScore
from app.services.detectors.readme_detector import detect_readme
from app.services.detectors.docker_detector import detect_docker
from app.services.detectors.cicd_detector import detect_cicd
from app.services.detectors.license_detector import detect_license
from app.services.detectors.security_detector import detect_security
from app.services.quality_service import calculate_quality_score
from app.services.summary_service import generate_repository_summary
from app.services.evidence_service import generate_evidence
from app.services.pipeline.registry import DetectorRegistry
from app.services.recommendation_service import generate_recommendations


class AnalysisPipeline:

    def __init__(self, repo_path):
        self.repo_path = repo_path

    def run(self):
        
        registry = DetectorRegistry()

        # Detect technologies
        config_score = registry.get("config").analyze(self.repo_path)
        dependency_score = detect_dependencies(self.repo_path)

        # Detect architecture
        folder_result = detect_folder_structure(self.repo_path)
        readme_score = detect_readme(self.repo_path)
        docker_result = detect_docker(self.repo_path)
        cicd_result = detect_cicd(self.repo_path)
        license_result = detect_license(self.repo_path)
        security_result = detect_security(self.repo_path)

        # Final score object
        final_score = TechnologyScore()

        final_score.merge(config_score)
        final_score.merge(dependency_score)
        final_score.merge(folder_result["score"])
        final_score.merge(readme_score)
        final_score.merge(docker_result["score"])
        final_score.merge(cicd_result["score"])

        tech_stack = final_score.get_results()

        analysis_context = {
            "repo_path": self.repo_path,
            "tech_stack": tech_stack,
            "architecture": folder_result["architecture"],
            "repository_features": folder_result["repository_features"],
            "folders": folder_result["folders"],
            "docker": docker_result,
            "cicd": cicd_result,
            "readme": readme_score,
            "license": license_result["license"],
            "security": security_result,
        }

        quality = calculate_quality_score(analysis_context)

        summary = generate_repository_summary({
            **analysis_context,
            "quality": quality
        })
        recommendations = generate_recommendations({
            **analysis_context,
            "quality": quality
        })

        evidence = generate_evidence(self.repo_path, tech_stack)

        return {
            "tech_stack": tech_stack,
            "architecture": folder_result["architecture"],
            "repository_features": folder_result["repository_features"],
            "folders": folder_result["folders"],
            "docker": docker_result,
            "cicd": cicd_result,
            "license": license_result["license"],
            "security": security_result,
            "quality": quality,
            "ai_summary": summary,
            "recommendations": recommendations,
            "evidence": evidence
        }