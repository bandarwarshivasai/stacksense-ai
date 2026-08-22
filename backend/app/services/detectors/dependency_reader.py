import os
import json
import re
import tomllib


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
    "__tests__",
}


def _get_package_score(relative_path):
    relative_path = relative_path.replace("\\", "/")

    if relative_path in {
        "package.json",
        "pyproject.toml",
        "setup.py",
        "setup.cfg",
        "requirements.txt",
    }:
        return 100

    if relative_path.startswith("packages/"):
        return 60

    return 30


def _read_package_json(package_file, relative_path):
    try:
        with open(
            package_file,
            "r",
            encoding="utf-8"
        ) as f:
            package = json.load(f)
    except Exception:
        return None

    return {
        "package_file": relative_path,
        "package_name": package.get("name", "").lower(),
        "package_score": _get_package_score(relative_path),

        "dependencies": package.get(
            "dependencies",
            {}
        ),

        "dev_dependencies": package.get(
            "devDependencies",
            {}
        ),

        "peer_dependencies": package.get(
            "peerDependencies",
            {}
        ),
    }

def _read_pyproject_toml(package_file, relative_path):
    try:
        with open(
            package_file,
            "rb"
        ) as f:
            data = tomllib.load(f)

    except Exception:
        return None

    dependencies = {}
    dev_dependencies = {}
    peer_dependencies = {}

    # --------------------------------------------------
    # PEP 621 project dependencies
    # --------------------------------------------------

    project = data.get("project", {})

    for dependency in project.get("dependencies", []):
        name = re.split(
            r"[<>=!~;\[\]]",
            dependency
        )[0].strip().lower()

        if name:
            dependencies[name] = dependency

    # --------------------------------------------------
    # Optional dependencies
    # --------------------------------------------------

    optional_dependencies = project.get(
        "optional-dependencies",
        {}
    )

    for group_name, group_dependencies in optional_dependencies.items():

        for dependency in group_dependencies:
            name = re.split(
                r"[<>=!~;\[\]]",
                dependency
            )[0].strip().lower()

            if name:
                dev_dependencies[name] = dependency

    # --------------------------------------------------
    # Poetry dependencies
    # --------------------------------------------------

    poetry = data.get("tool", {}).get("poetry", {})

    poetry_dependencies = poetry.get(
        "dependencies",
        {}
    )

    for name in poetry_dependencies:

        normalized_name = name.strip().lower()

        if normalized_name != "python":
            dependencies[normalized_name] = str(
                poetry_dependencies[name]
            )

    # --------------------------------------------------
    # Poetry development dependencies
    # --------------------------------------------------

    poetry_groups = poetry.get(
        "group",
        {}
    )

    for group_name, group_data in poetry_groups.items():

        group_dependencies = group_data.get(
            "dependencies",
            {}
        )

        for name, value in group_dependencies.items():

            normalized_name = name.strip().lower()

            dev_dependencies[normalized_name] = str(value)

    # --------------------------------------------------
    # PEP 735 dependency groups
    # --------------------------------------------------

    dependency_groups = data.get(
        "dependency-groups",
        {}
    )

    for group_name, group_dependencies in dependency_groups.items():

        group_name_lower = group_name.lower()

        for dependency in group_dependencies:

            # Dependency groups may contain strings
            # such as:
            #
            # requests[socks]
            # pytest>=3
            # pytest-cov
            #
            # We only need the package name.

            if not isinstance(dependency, str):
                continue

            name = re.split(
                r"[<>=!~;\[\]]",
                dependency
            )[0].strip().lower()

            if not name:
                continue

            # Test-related groups
            if (
                group_name_lower == "test"
                or group_name_lower == "tests"
                or "test" in group_name_lower
            ):
                dev_dependencies[name] = dependency

            # Development-related groups
            elif (
                group_name_lower == "dev"
                or "dev" in group_name_lower
            ):
                dev_dependencies[name] = dependency

    # --------------------------------------------------
    # Nothing detected
    # --------------------------------------------------

    if not (
        dependencies
        or dev_dependencies
        or peer_dependencies
    ):
        return None

    return {
        "package_file": relative_path,
        "package_name": project.get(
            "name",
            ""
        ).lower(),

        "package_score": _get_package_score(
            relative_path
        ),

        "dependencies": dependencies,

        "dev_dependencies": dev_dependencies,

        "peer_dependencies": peer_dependencies,
    }

def _read_requirements_txt(package_file, relative_path):
    try:
        with open(
            package_file,
            "r",
            encoding="utf-8",
            errors="ignore"
        ) as f:
            lines = f.readlines()
    except Exception:
        return None

    dependencies = {}

    for line in lines:
        line = line.strip()

        if not line or line.startswith("#"):
            continue

        name = re.split(
            r"[<>=!~;\[\]]",
            line
        )[0].strip().lower()

        if name:
            dependencies[name] = line

    if not dependencies:
        return None

    return {
        "package_file": relative_path,
        "package_name": "",
        "package_score": _get_package_score(relative_path),

        "dependencies": dependencies,
        "dev_dependencies": {},
        "peer_dependencies": {},
    }


def read_package_dependencies(repo_path):
    packages = []

    for root, dirs, files in os.walk(repo_path):

        dirs[:] = [
            d for d in dirs
            if d not in SKIP_FOLDERS
        ]

        # --------------------------------------------------
        # package.json
        # --------------------------------------------------

        if "package.json" in files:

            package_file = os.path.join(
                root,
                "package.json"
            )

            relative_path = os.path.relpath(
                package_file,
                repo_path
            ).replace("\\", "/")

            result = _read_package_json(
                package_file,
                relative_path
            )

            if result:
                packages.append(result)

        # --------------------------------------------------
        # pyproject.toml
        # --------------------------------------------------

        if "pyproject.toml" in files:

            package_file = os.path.join(
                root,
                "pyproject.toml"
            )

            relative_path = os.path.relpath(
                package_file,
                repo_path
            ).replace("\\", "/")

            result = _read_pyproject_toml(
                package_file,
                relative_path
            )

            if result:
                packages.append(result)

        # --------------------------------------------------
        # requirements.txt
        # --------------------------------------------------

        if "requirements.txt" in files:

            package_file = os.path.join(
                root,
                "requirements.txt"
            )

            relative_path = os.path.relpath(
                package_file,
                repo_path
            ).replace("\\", "/")

            result = _read_requirements_txt(
                package_file,
                relative_path
            )

            if result:
                packages.append(result)

    return packages