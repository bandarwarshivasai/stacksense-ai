import os

from app.services.detectors.score_engine import TechnologyScore


def detect_cicd(repo_path: str):

    score = TechnologyScore()

    cicd_files = {
        ".github/workflows": ("GitHub Actions", 100),
        ".gitlab-ci.yml": ("GitLab CI", 100),
        "Jenkinsfile": ("Jenkins", 100),
        "azure-pipelines.yml": ("Azure Pipelines", 100),
        ".circleci/config.yml": ("CircleCI", 100),
        ".travis.yml": ("Travis CI", 100),
        "bitbucket-pipelines.yml": ("Bitbucket Pipelines", 100)
    }

    detected_files = []

    for path, (technology, confidence) in cicd_files.items():

        full_path = os.path.join(repo_path, path)

        if os.path.exists(full_path):

            score.add(
                "devops",
                technology,
                confidence
            )

            detected_files.append(full_path)

    return {
        "score": score,
        "files": detected_files
    }