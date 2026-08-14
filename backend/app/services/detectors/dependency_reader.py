import os
import json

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
    "docs",
    "documentation",
    "test",
    "tests",
    "__tests__"
}


def read_package_dependencies(repo_path):
    packages = []

    for root, dirs, files in os.walk(repo_path):

        dirs[:] = [d for d in dirs if d not in SKIP_FOLDERS]

        if "package.json" not in files:
            continue

        package_file = os.path.join(root, "package.json")
        relative_path = os.path.relpath(package_file, repo_path).replace("\\", "/")

        if relative_path == "package.json":
            package_score = 100
        elif relative_path.startswith("packages/"):
            package_score = 60
        else:
            package_score = 30

        try:
            with open(package_file, "r", encoding="utf-8") as f:
                package = json.load(f)
        except Exception:
            continue

        packages.append({
            "package_file": relative_path,
            "package_name": package.get("name", "").lower(),
            "package_score": package_score,
            "dependencies": package.get("dependencies", {}),
            "dev_dependencies": package.get("devDependencies", {}),
            "peer_dependencies": package.get("peerDependencies", {})
        })

    return packages