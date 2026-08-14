import os

from app.services.detectors.dependency_mappings import DEPENDENCY_MAPPINGS
from app.services.detectors.score_engine import TechnologyScore
from app.services.detectors.dependency_reader import read_package_dependencies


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


def detect_dependencies(repo_path: str):

    score = TechnologyScore()
    
    packages = read_package_dependencies(repo_path)
    # ---------------------------------------
    # Parse every package.json
    # ---------------------------------------

    for package in packages:

        package_score = package["package_score"]
        
        dependencies = package.get("dependencies", {})
        dev_dependencies = package.get("dev_dependencies", {})
        peer_dependencies = package.get("peer_dependencies", {})
        package_name = package.get("package_name", "")
        # ---------------------------------------
        # Detect from package name
        # ---------------------------------------

        package_name = package.get("name", "").lower()

        for category, mappings in DEPENDENCY_MAPPINGS.items():

            if package_name in mappings:

                tech = mappings[package_name]

                # Package name = strongest evidence
                score.add(category, tech, package_score + 20)

        # ---------------------------------------
        # Detect from dependencies
        # ---------------------------------------

        for dependency in dependencies:

            dependency = dependency.lower()

            for category, mappings in DEPENDENCY_MAPPINGS.items():

                if dependency in mappings:

                    tech = mappings[dependency]

                    score.add(category, tech, package_score)
                    
                            
                # ---------------------------------------
        # Detect from devDependencies
        # ---------------------------------------

        for dependency in dev_dependencies:

            dependency = dependency.lower()

            for category, mappings in DEPENDENCY_MAPPINGS.items():

                if dependency in mappings:

                    tech = mappings[dependency]

                    # Dev dependencies are weaker evidence
                    score.add(category, tech, max(package_score - 20, 20))


        # ---------------------------------------
        # Detect from peerDependencies
        # ---------------------------------------

        for dependency in peer_dependencies:

            dependency = dependency.lower()

            for category, mappings in DEPENDENCY_MAPPINGS.items():

                if dependency in mappings:

                    tech = mappings[dependency]

                    # Peer dependencies are slightly stronger than devDependencies
                    score.add(category, tech, max(package_score - 10, 20))

    # ---------------------------------------
    # Detect Package Manager
    # ---------------------------------------

    if os.path.exists(os.path.join(repo_path, "yarn.lock")):
        score.add("package_manager", "Yarn", 80)

    if os.path.exists(os.path.join(repo_path, "package-lock.json")):
        score.add("package_manager", "npm", 80)

    if os.path.exists(os.path.join(repo_path, "pnpm-lock.yaml")):
        score.add("package_manager", "pnpm", 80)

    return score