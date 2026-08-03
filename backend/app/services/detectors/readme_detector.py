import os
import re

from app.services.detectors.score_engine import TechnologyScore
from app.services.detectors.tech_mappings import README_MAPPINGS


def detect_readme(repo_path: str):

    score = TechnologyScore()

    README_FILES = [
        "README.md",
        "README.MD",
        "readme.md",
        "Readme.md"
    ]

    readme_path = None

    for filename in README_FILES:

        path = os.path.join(repo_path, filename)

        if os.path.exists(path):
            readme_path = path
            break

    if not readme_path:
        return score

    try:

        with open(readme_path, "r", encoding="utf-8", errors="ignore") as file:
            content = file.read().lower()

    except Exception:
        return score

    for category, mappings in README_MAPPINGS.items():

        for keyword, technology in mappings.items():

            pattern = r"\b" + re.escape(keyword) + r"\b"

            if re.search(pattern, content):

                score.add(category, technology, 20)
    # print("README Detector Scores:", score.scores)

    return score