import os
import fnmatch

from app.services.detectors.tech_mappings import CONFIG_FILE_MAPPINGS
from app.services.detectors.score_engine import TechnologyScore


def detect_config(repo_path: str):

    score = TechnologyScore()

    if not os.path.exists(repo_path):
        return score

    # ==========================================
    # Folders to Ignore
    # ==========================================

    SKIP_FOLDERS = {
        ".git",
        "node_modules",
        "__pycache__",
        ".next",
        "dist",
        "build",
        "coverage",
        ".venv",
        "venv",
        "env",

        # Ignore demo/example projects
        "examples",
        "example",
        "fixtures",
        "benchmark",
        "benchmarks",
        "playground",
        "demo",
        "demos",
        "samples",
        "sample",

        # Ignore documentation
        "docs",
        "documentation",

        # Ignore test folders
        "test",
        "tests",
        "__tests__"
    }

    # ==========================================
    # Collect Files
    # ==========================================

    all_files = set()
    file_locations = {}

    for root, dirs, files in os.walk(repo_path):

        dirs[:] = [d for d in dirs if d not in SKIP_FOLDERS]

        for file in files:

            all_files.add(file)

            relative_path = os.path.relpath(
                os.path.join(root, file),
                repo_path
            )

            file_locations[file] = relative_path.replace("\\", "/")

    # ==========================================
    # Generic Config Detection
    # ==========================================

    for category, mappings in CONFIG_FILE_MAPPINGS.items():

        for pattern, technology in mappings.items():

            matched = False

            if "*" in pattern:

                for file in all_files:

                    if fnmatch.fnmatch(file, pattern):
                        matched = True
                        break

            else:

                matched = pattern in all_files

            if matched:

                score.add(category, technology, 40)
    # ==========================================
    # JavaScript Detection
    # ==========================================

    if "package.json" in all_files:

       score.add("languages", "JavaScript", 40)
    # ==========================================
    # Docker Detection
    # ==========================================

    if "Dockerfile" in all_files:
        score.add("devops", "Docker", 40)

    if (
        "docker-compose.yml" in all_files
        or
        "docker-compose.yaml" in all_files
    ):
        
        score.add("devops", "Docker Compose", 40)
    # ==========================================
    # GitHub Actions
    # ==========================================

    github_workflows = os.path.join(
        repo_path,
        ".github",
        "workflows"
    )

    if os.path.exists(github_workflows):

        score.add("devops", "GitHub Actions", 40)
    # ==========================================
    # Sort Results
    # ==========================================

    return score