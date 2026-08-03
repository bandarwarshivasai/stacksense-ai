import os
import re

from app.services.detectors.score_engine import TechnologyScore


def detect_docker(repo_path: str):

    score = TechnologyScore()

    docker_files = [
        "Dockerfile",
        "docker-compose.yml",
        "docker-compose.yaml",
        "compose.yml",
        "compose.yaml"
    ]

    found_files = []

    # ---------------------------------------
    # Find Docker-related files
    # ---------------------------------------

    for root, dirs, files in os.walk(repo_path):

        for file in files:

            if file in docker_files:
                found_files.append(os.path.join(root, file))

    if not found_files:
        return {
            "score": score,
            "files": [],
            "contents": []
        }

    contents = []

    # ---------------------------------------
    # Read Docker files
    # ---------------------------------------

    for file_path in found_files:

        try:

            with open(file_path, "r", encoding="utf-8", errors="ignore") as file:
                content = file.read()

            contents.append(content)

        except Exception:
            continue

    # ---------------------------------------
    # Detect Docker & Docker Compose
    # ---------------------------------------

    docker_detected = False
    compose_detected = False

    for content in contents:

        lower = content.lower()

        if "from " in lower:
            docker_detected = True

        if "services:" in lower or "version:" in lower:
            compose_detected = True

    if docker_detected:
        score.add("devops", "Docker", 100)

    if compose_detected:
        score.add("devops", "Docker Compose", 80)

    # ---------------------------------------
    # Detect Base Images
    # ---------------------------------------

    base_images = {
        "node": ("backend", "Node.js"),
        "python": ("languages", "Python"),
        "openjdk": ("languages", "Java"),
        "eclipse-temurin": ("languages", "Java"),
        "nginx": ("devops", "Nginx"),
        "redis": ("database", "Redis"),
        "postgres": ("database", "PostgreSQL"),
        "mysql": ("database", "MySQL"),
        "mongo": ("database", "MongoDB"),
        "golang": ("languages", "Go"),
        "rust": ("languages", "Rust")
    }

    for content in contents:

        lower = content.lower()

        matches = re.findall(r"from\s+([^\s:]+)", lower)

        for image in matches:

            for key, (category, technology) in base_images.items():

                if key in image:
                    score.add(category, technology, 40)

    # ---------------------------------------
    # Detect Multi-stage Build
    # ---------------------------------------

    for content in contents:

        from_count = len(re.findall(r"^\s*from\s+", content.lower(), re.MULTILINE))

        if from_count > 1:
            score.add("devops", "Multi-Stage Docker Build", 60)

    # ---------------------------------------
    # Detect Exposed Ports
    # ---------------------------------------

    for content in contents:

        ports = re.findall(r"expose\s+(\d+)", content.lower())

        if ports:
            score.add("devops", "Containerized Application", 40)

    return {
        "score": score,
        "files": found_files,
        "contents": contents
    }