import json
from pathlib import Path

from app.services.supabase_service import supabase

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


def get_analysis_preferences(user_id=None):
    """
    Load repository analysis preferences.

    If a user_id is provided, load the user's preferences
    from Supabase.

    If no user_id is provided, fall back to the legacy
    settings.json file for internal callers that do not
    yet provide a user ID.
    """

    defaults = {
        "Deep security scan": True,
        "Generate documentation": True,
        "Detect architecture patterns": True,
        "Include test coverage signals": False,
    }

    # --------------------------------------------------
    # Supabase user settings
    # --------------------------------------------------

    if user_id:
        try:
            response = (
                supabase
                .table("user_settings")
                .select("analysis")
                .eq("user_id", user_id)
                .maybe_single()
                .execute()
            )

            settings = response.data or {}

            return {
                **defaults,
                **(settings.get("analysis") or {}),
            }

        except Exception as error:
            print(
                "Failed to load user analysis preferences:",
                error,
            )

            return defaults

    # --------------------------------------------------
    # Legacy fallback
    # --------------------------------------------------

    settings_path = (
        Path(__file__).resolve().parents[3]
        / "data"
        / "settings.json"
    )

    try:
        if not settings_path.exists():
            return defaults

        with settings_path.open(
            "r",
            encoding="utf-8",
        ) as file:
            settings = json.load(file)

        return {
            **defaults,
            **settings.get(
                "analysis",
                {},
            ),
        }

    except (
        json.JSONDecodeError,
        OSError,
    ):
        return defaults


class AnalysisPipeline:

    def __init__(
        self,
        repo_path,
        user_id=None,
    ):
        self.repo_path = repo_path
        self.user_id = user_id

    def run(self):

        registry = DetectorRegistry()

        # Load current analysis preferences.
        analysis_preferences = get_analysis_preferences(
            self.user_id
        )

        # --------------------------------------------------
        # Detect technologies
        # --------------------------------------------------

        config_score = registry.get(
            "config"
        ).analyze(
            self.repo_path
        )

        dependency_score = detect_dependencies(
            self.repo_path
        )

        # --------------------------------------------------
        # Detect architecture
        # --------------------------------------------------

        detect_architecture = analysis_preferences.get(
            "Detect architecture patterns",
            True,
        )

        folder_result = detect_folder_structure(
            self.repo_path,
            detect_architecture=detect_architecture,
        )

        readme_score = detect_readme(
            self.repo_path
        )

        docker_result = detect_docker(
            self.repo_path
        )

        cicd_result = detect_cicd(
            self.repo_path
        )

        cicd_output = {
            "score": {
                "scores": dict(
                    cicd_result["score"].scores
                ),
                "categories": dict(
                    cicd_result["score"].categories
                ),
            },
            "files": cicd_result["files"],
        }

        license_result = detect_license(
            self.repo_path
        )

        # --------------------------------------------------
        # Security analysis
        # --------------------------------------------------

        deep_security_scan = analysis_preferences.get(
            "Deep security scan",
            True,
        )

        security_result = detect_security(
            self.repo_path,
            deep_scan=deep_security_scan,
        )

        # --------------------------------------------------
        # Final technology score
        # --------------------------------------------------

        final_score = TechnologyScore()

        final_score.merge(
            config_score
        )

        final_score.merge(
            dependency_score
        )

        final_score.merge(
            folder_result["score"]
        )

        final_score.merge(
            readme_score
        )

        final_score.merge(
            docker_result["score"]
        )

        final_score.merge(
            cicd_result["score"]
        )

        tech_stack = (
            final_score.get_results()
        )

        # --------------------------------------------------
        # Analysis context
        # --------------------------------------------------

        analysis_context = {
            "repo_path": self.repo_path,

            "analysis_preferences":
                analysis_preferences,

            "tech_stack":
                tech_stack,

            "architecture":
                folder_result[
                    "architecture"
                ],

            "repository_features":
                folder_result[
                    "repository_features"
                ],

            "folders":
                folder_result[
                    "folders"
                ],

            "docker":
                docker_result,

            "cicd":
                cicd_output,

            "readme":
                readme_score,

            "license":
                license_result[
                    "license"
                ],

            "security":
                security_result,
        }

        # --------------------------------------------------
        # Quality analysis
        # --------------------------------------------------

        quality = calculate_quality_score(
            analysis_context
        )

        # --------------------------------------------------
        # AI summary
        # --------------------------------------------------

        summary = generate_repository_summary(
            {
                **analysis_context,
                "quality": quality,
            }
        )

        # --------------------------------------------------
        # Recommendations
        # --------------------------------------------------

        recommendations = generate_recommendations(
            {
                **analysis_context,
                "quality": quality,
            }
        )

        # --------------------------------------------------
        # Evidence
        # --------------------------------------------------

        evidence = generate_evidence(
            self.repo_path,
            tech_stack,
        )

        # --------------------------------------------------
        # Final result
        # --------------------------------------------------

        return {
            "tech_stack":
                tech_stack,

            "architecture":
                folder_result[
                    "architecture"
                ],

            "repository_features":
                folder_result[
                    "repository_features"
                ],

            "folders":
                folder_result[
                    "folders"
                ],

            "docker":
                docker_result,

            "cicd":
                cicd_output,

            "license":
                license_result[
                    "license"
                ],

            "security":
                security_result,

            "quality":
                quality,

            "ai_summary":
                summary,

            "recommendations":
                recommendations,

            "evidence":
                evidence,
        }