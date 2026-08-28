import os

from app.services.detectors.score_engine import TechnologyScore
from app.services.analyzers.architecture_analyzer import analyze_architecture


# ==========================
# Folder Mappings
# ==========================

FOLDER_MAPPINGS = {
    # Core
    "src": "Source Code",
    "public": "Public Assets",
    "assets": "Static Assets",
    "docs": "Documentation",

    # Frontend
    "components": "Components",
    "pages": "Pages Directory",
    "app": "Application Directory",
    "hooks": "React Hooks",
    "context": "React Context",
    "contexts": "React Context",
    "layouts": "Layouts",
    "styles": "Styles",

    # Backend
    "api": "API Layer",
    "routes": "Routing",
    "controllers": "Controllers",
    "services": "Services",
    "middleware": "Middleware",
    "middlewares": "Middleware",
    "models": "Models",
    "schemas": "Schemas",

    # Configuration
    "config": "Configuration",
    "configs": "Configuration",

    # Utilities
    "utils": "Utility Functions",
    "helpers": "Helper Functions",

    # Testing
    "tests": "Testing",
    "test": "Testing",
    "__tests__": "Testing",

    # DevOps
    ".github": "GitHub Actions",
    "docker": "Docker",

    # Database
    "prisma": "Prisma",
    "migrations": "Database Migrations",

    # Monorepo / Advanced
    "packages": "Packages",
    "libs": "Shared Libraries",
    "lib": "Library",
    "shared": "Shared Modules",
    "scripts": "Automation Scripts",
    "examples": "Example Projects",
    "fixtures": "Testing Fixtures",
    "plugins": "Plugin System",
    "extensions": "Extensions",
    "themes": "Themes",
    "locales": "Localization",
    "i18n": "Internationalization",
    "compiler": "Compiler",
}


# ==========================
# Ignore These Folders
# ==========================

SKIP_FOLDERS = {
    ".git",
    "node_modules",
    "__pycache__",
    ".next",
    "dist",
    "build",
    "coverage",
    ".idea",
    ".vscode",
    ".venv",
    "venv",
    "env",
    "target",
    "bin",
    "obj",
}


def detect_folder_structure(
    repo_path: str,
    detect_architecture: bool = True,
):

    """
    Detect project architecture and repository structure
    from folder patterns.

    When detect_architecture is False, folder and repository
    feature detection still runs, but architecture pattern
    detection is skipped.
    """

    score = TechnologyScore()

    result = {
        "architecture": [],
        "repository_features": [],
        "folders": [],
    }

    if not os.path.exists(repo_path):
        return {
            "architecture": [],
            "repository_features": [],
            "folders": [],
            "score": score,
        }

    folder_names = set()

    try:

        # Walk through the entire repository
        for root, dirs, files in os.walk(repo_path):

            # Skip unwanted folders
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in SKIP_FOLDERS
            ]

            # Collect every folder name
            for folder in dirs:

                folder = folder.lower()

                folder_names.add(folder)

                # -------------------------
                # Folder-based technology scoring
                # -------------------------

                if folder == "components":
                    score.add(
                        "frontend",
                        "React",
                        20,
                    )

                elif folder == "hooks":
                    score.add(
                        "frontend",
                        "React",
                        20,
                    )

                elif folder == "controllers":
                    score.add(
                        "backend",
                        "Express",
                        20,
                    )

                elif folder == "routes":
                    score.add(
                        "backend",
                        "Express",
                        20,
                    )

                elif folder in [
                    "middleware",
                    "middlewares",
                ]:
                    score.add(
                        "backend",
                        "Express",
                        20,
                    )

                elif folder == "services":
                    score.add(
                        "backend",
                        "Express",
                        20,
                    )

                elif folder == "prisma":
                    score.add(
                        "orm",
                        "Prisma",
                        30,
                    )

                elif folder == "migrations":
                    score.add(
                        "database",
                        "SQL",
                        20,
                    )

    except Exception:
        return {
            "architecture": [],
            "repository_features": [],
            "folders": [],
            "score": score,
        }

    # -------------------------
    # Detect repository folders
    # -------------------------

    for folder in folder_names:

        if folder in FOLDER_MAPPINGS:

            result["folders"].append(
                folder
            )

            feature = FOLDER_MAPPINGS[
                folder
            ]

            if feature not in result[
                "repository_features"
            ]:
                result[
                    "repository_features"
                ].append(feature)

    # -------------------------
    # Detect architecture
    # -------------------------

    if detect_architecture:

        result["architecture"] = (
            analyze_architecture(
                folder_names,
                score.get_results(),
            )
        )

    else:

        result["architecture"] = []

    # -------------------------
    # Sort results
    # -------------------------

    result["folders"].sort()

    result["architecture"].sort()

    result[
        "repository_features"
    ].sort()

    return {
        "architecture":
            result["architecture"],

        "repository_features":
            result["repository_features"],

        "folders":
            result["folders"],

        "score":
            score,
    }