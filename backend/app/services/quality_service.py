import os
import re
from typing import Dict


# ---------------------------------------------------------------------------
# StackSense AI - Repository Quality Scoring
#
# The quality score is evidence-based and intentionally independent from the
# benchmark repository.  The scorer consumes detector output and verifies
# important evidence directly from the repository where necessary.
#
# Total = 100
#   Documentation : 15
#   Architecture  : 15
#   Testing       : 20
#   DevOps        : 15
#   Structure     : 15
#   License       : 5
#   Security      : 15
# ---------------------------------------------------------------------------


def get_grade(score: int):
    if score >= 90:
        return "A+"
    if score >= 80:
        return "A"
    if score >= 70:
        return "B"
    if score >= 60:
        return "C"
    if score >= 50:
        return "D"
    return "F"


SKIP_DIRS = {
    ".git",
    "node_modules",
    ".venv",
    "venv",
    "env",
    "__pycache__",
    ".next",
    "dist",
    "build",
    "coverage",
    ".idea",
    ".vscode",
    "target",
    "bin",
    "obj",
}


def _norm_set(values):
    return {str(value).lower() for value in values}


def _read_text(path):
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as file:
            return file.read()
    except Exception:
        return ""


def _find_readme(repo_path):
    for name in ("README.md", "README.MD", "readme.md", "Readme.md"):
        path = os.path.join(repo_path, name)
        if os.path.isfile(path):
            return path
    return None


def _walk_files(repo_path):
    """Yield repository files while excluding generated/dependency folders."""
    for root, dirs, files in os.walk(repo_path):
        dirs[:] = [
            d for d in dirs
            if d.lower() not in SKIP_DIRS
        ]
        for filename in files:
            yield os.path.join(root, filename)


def _readme_section_evidence(content):
    """
    Score actual README headings rather than isolated words.

    We intentionally avoid treating words such as 'api' or code fences as
    complete documentation sections by themselves.
    """
    headings = []
    for line in content.splitlines():
        stripped = line.strip()
        match = re.match(r"^#{1,6}\s+(.+?)\s*$", stripped)
        if match:
            headings.append(match.group(1).lower())

    groups = {
        "purpose": (
            "overview", "about", "introduction", "description",
            "what is", "features"
        ),
        "installation": (
            "installation", "install", "setup", "getting started"
        ),
        "usage": (
            "usage", "quickstart", "quick start", "how to use"
        ),
        "configuration": (
            "configuration", "config", "environment", "environment variables"
        ),
        "development": (
            "development", "contributing", "contribution", "development setup"
        ),
        "api": (
            "api", "api reference", "reference", "documentation"
        ),
    }

    detected = []
    for category, aliases in groups.items():
        if any(
            heading == alias
            or heading.startswith(alias + " ")
            or alias in heading
            for heading in headings
            for alias in aliases
        ):
            detected.append(category)

    return detected


def _has_any_file(repo_path, names):
    return any(
        os.path.isfile(os.path.join(repo_path, name))
        for name in names
    )


def _workflow_text(repo_path):
    workflow_dir = os.path.join(repo_path, ".github", "workflows")
    if not os.path.isdir(workflow_dir):
        return "", []

    files = []
    text_parts = []

    for filename in os.listdir(workflow_dir):
        if not filename.lower().endswith((".yml", ".yaml")):
            continue

        path = os.path.join(workflow_dir, filename)
        if not os.path.isfile(path):
            continue

        files.append(filename)
        text_parts.append(_read_text(path).lower())

    return "\n".join(text_parts), files


def _repository_config_text(repo_path):
    names = {
        "package.json",
        "pyproject.toml",
        "tox.ini",
        "pytest.ini",
        "setup.cfg",
        "setup.py",
        "requirements.txt",
        "requirements-dev.txt",
        "requirements-test.txt",
        "package-lock.json",
        "pnpm-lock.yaml",
        "yarn.lock",
    }

    parts = []
    for path in _walk_files(repo_path):
        if os.path.basename(path).lower() in names:
            parts.append(_read_text(path).lower())
    return "\n".join(parts)


def _count_test_files(repo_path):
    count = 0
    integration = False

    for path in _walk_files(repo_path):
        lower_path = path.replace("\\", "/").lower()
        filename = os.path.basename(lower_path)

        if (
            "/tests/" in lower_path
            or "/test/" in lower_path
            or "/__tests__/" in lower_path
            or filename.startswith("test_")
            or filename.endswith("_test.py")
            or filename.endswith(".test.js")
            or filename.endswith(".test.ts")
            or filename.endswith(".test.jsx")
            or filename.endswith(".test.tsx")
            or filename.endswith(".spec.js")
            or filename.endswith(".spec.ts")
            or filename.endswith(".spec.jsx")
            or filename.endswith(".spec.tsx")
        ):
            count += 1

        if any(
            marker in lower_path
            for marker in (
                "/integration/",
                "/integrations/",
                "/e2e/",
                "/end_to_end/",
            )
        ):
            integration = True

    return count, integration


def _has_coverage(config_text):
    return any(
        indicator in config_text
        for indicator in (
            "coverage",
            "pytest-cov",
            "nyc",
            "c8",
            "istanbul",
        )
    )


def _has_additional_testing_tool(config_text):
    return any(
        tool in config_text
        for tool in (
            "pytest-mock",
            "pytest-xdist",
            "pytest-httpbin",
            "hypothesis",
            "mocha",
            "chai",
            "supertest",
            "jest",
            "testing-library",
        )
    )


def calculate_quality_score(context: Dict):
    tech_stack = context["tech_stack"]
    architecture = context["architecture"]
    repository_features = context["repository_features"]
    folders = context["folders"]
    docker = context["docker"]
    license_info = context["license"]
    security = context["security"]
    repo_path = context["repo_path"]

    analysis_preferences = context.get(
        "analysis_preferences",
        {},
    )

    include_test_coverage = analysis_preferences.get(
        "Include test coverage signals",
        False,
    )

    overall = 0
    breakdown = {}
    strengths = []
    improvements = []

    folder_set = _norm_set(folders)
    feature_set = _norm_set(repository_features)

    # =======================================================================
    # 1. DOCUMENTATION - 15
    # =======================================================================
    documentation = 0
    reasons = []

    readme_path = _find_readme(repo_path)

    if readme_path:
        content = _read_text(readme_path)
        sections = _readme_section_evidence(content)

        documentation += 2
        reasons.append("README detected")

        # Up to 6 points for meaningful documented areas.
        section_points = min(len(sections), 6)
        documentation += section_points

        if sections:
            reasons.append(
                f"{len(sections)} README sections detected"
            )

        if len(sections) >= 4:
            strengths.append("README covers multiple useful documentation areas.")
        else:
            improvements.append(
                "Expand README with installation, usage, configuration, "
                "development, or API guidance."
            )
    else:
        improvements.append("Add a README with project purpose and usage.")

    if "docs" in folder_set or "documentation" in feature_set:
        documentation += 3
        reasons.append("Documentation directory detected")
        strengths.append("Dedicated documentation directory detected.")
    else:
        improvements.append("Consider a dedicated documentation directory.")

    if _has_any_file(
        repo_path,
        (
            "mkdocs.yml",
            "mkdocs.yaml",
            "docusaurus.config.js",
            "docusaurus.config.ts",
            "typedoc.json",
            "conf.py",
        ),
    ):
        documentation += 2
        reasons.append("Documentation tooling detected")

    if "examples" in folder_set or "example projects" in feature_set:
        documentation += 1
        reasons.append("Examples separated")

    # Changelog/release notes are useful documentation evidence but are not
    # required for a high-quality library.
    if _has_any_file(
        repo_path,
        (
            "CHANGELOG.md",
            "CHANGES.md",
            "CHANGES.rst",
            "HISTORY.md",
            "HISTORY.rst",
            "RELEASE.md",
        ),
    ):
        documentation += 1
        reasons.append("Changelog/release documentation detected")

    if _has_any_file(
        repo_path,
        (
            ".readthedocs.yaml",
            ".readthedocs.yml",
        ),
    ):
        documentation += 1
        reasons.append("Documentation hosting configuration detected")

    documentation = min(documentation, 15)

    if documentation >= 12:
        strengths.append("Strong repository documentation detected.")
    elif documentation < 7:
        improvements.append("Improve repository documentation quality.")

    breakdown["Documentation"] = {
        "score": documentation,
        "max_score": 15,
        "reason": (
            f"Documentation score: {documentation}/15. "
            + ", ".join(reasons)
            if reasons
            else "Limited documentation detected."
        ),
    }
    overall += documentation

    # =======================================================================
    # 2. ARCHITECTURE - 15
    # =======================================================================
    #
    # Important: structural folder patterns are NOT treated as full
    # architecture patterns. They are supporting evidence only.
    # =======================================================================
    architecture_score = 0
    architecture_reasons = []

    major_patterns = {
        "MVC Architecture",
        "Layered Architecture",
        "Component-Based Architecture",
        "Monorepo",
        "Library Source Layout",
    }

    major_detected = [
        pattern for pattern in architecture
        if pattern in major_patterns
    ]

    # A recognized architecture gets strong credit, but duplicate structural
    # patterns cannot inflate this score.
    if major_detected:
        architecture_score += min(len(major_detected) * 5, 10)
        architecture_reasons.append(
            "Recognized patterns: " + ", ".join(major_detected)
        )

    # Source/module organization is useful architectural evidence.
    # Support both common source layouts: src/ and lib/.
    if "src" in folder_set:
        architecture_score += 3
        architecture_reasons.append("Source/module layout detected")
    elif "lib" in folder_set:
        architecture_score += 3
        architecture_reasons.append("Library source layout detected")

    # Separation of concerns: count only distinct architectural roles.
    role_folders = {
        name for name in (
            "controllers",
            "services",
            "models",
            "routes",
            "api",
            "middleware",
            "schemas",
        )
        if name in folder_set
    }

    if len(role_folders) >= 3:
        architecture_score += 3
        architecture_reasons.append(
            "Multiple separation-of-concern modules detected"
        )
    elif len(role_folders) >= 2:
        architecture_score += 2
        architecture_reasons.append(
            "Separation-of-concern modules detected"
        )

    # Package/module evidence helps libraries that are not MVC applications.
    # Folder names alone are weak evidence, so verify that the package area
    # actually contains source files.
    package_roots = []

    if "src" in folder_set:
        src_root = os.path.join(repo_path, "src")
        if os.path.isdir(src_root):
            package_roots.append(src_root)

    if "lib" in folder_set:
        lib_root = os.path.join(repo_path, "lib")
        if os.path.isdir(lib_root):
            package_roots.append(lib_root)

    if "libs" in folder_set:
        libs_root = os.path.join(repo_path, "libs")
        if os.path.isdir(libs_root):
            package_roots.append(libs_root)

    package_source_files = 0
    package_child_dirs = 0

    source_extensions = {
        ".py", ".js", ".jsx", ".ts", ".tsx",
        ".java", ".go", ".rs", ".cpp", ".c", ".cs",
    }

    for package_root in package_roots:
        try:
            immediate_dirs = [
                name for name in os.listdir(package_root)
                if os.path.isdir(os.path.join(package_root, name))
                and name.lower() not in SKIP_DIRS
            ]
            package_child_dirs += len(immediate_dirs)

            for path in _walk_files(package_root):
                if os.path.splitext(path)[1].lower() in source_extensions:
                    package_source_files += 1
        except OSError:
            pass

    if package_source_files >= 5:
        architecture_score += 2
        architecture_reasons.append(
            "Verified modular source package detected"
        )

    if package_child_dirs >= 1 and package_source_files >= 5:
        architecture_score += 1
        architecture_reasons.append(
            "Source package contains multiple modules"
        )

    if _has_any_file(
        repo_path,
        (
            "pyproject.toml",
            "setup.py",
            "setup.cfg",
            "package.json",
        ),
    ):
        architecture_score += 1
        architecture_reasons.append(
            "Package/project metadata detected"
        )

    architecture_score = min(architecture_score, 15)

    if architecture_score >= 12:
        strengths.append("Strong architectural organization detected.")
    elif architecture_score >= 8:
        strengths.append("Defined project architecture detected.")
    else:
        improvements.append(
            "Improve architectural evidence and separation of concerns."
        )

    breakdown["Architecture"] = {
        "score": architecture_score,
        "max_score": 15,
        "reason": (
            f"{len(architecture)} architecture patterns detected. "
            + " ".join(architecture_reasons)
            if architecture_reasons
            else "No strong architectural evidence detected."
        ),
    }
    overall += architecture_score

    # =======================================================================
    # 3. TESTING - 20
    # =======================================================================
    testing_score = 0
    testing_reasons = []

    testing = tech_stack.get("testing", [])
    config_text = _repository_config_text(repo_path)
    test_file_count, has_integration_tests = _count_test_files(repo_path)

    if testing:
        testing_score += 4
        testing_reasons.append(
            "Testing framework: " + ", ".join(testing)
        )
    else:
        improvements.append("Add an automated testing framework.")

    if "tests" in folder_set or "testing" in feature_set:
        testing_score += 4
        testing_reasons.append("Dedicated test directory")
    else:
        improvements.append("Separate tests from production source code.")

    if _has_any_file(
        repo_path,
        (
            "pytest.ini",
            "tox.ini",
            "jest.config.js",
            "jest.config.ts",
            "vitest.config.js",
            "vitest.config.ts",
            ".mocharc.json",
            ".mocharc.yml",
            ".mocharc.yaml",
        ),
    ):
        testing_score += 2
        testing_reasons.append("Test configuration detected")

    if include_test_coverage and _has_coverage(config_text):
        testing_score += 3
        testing_reasons.append("Coverage tooling detected")

    # Test volume is only a supporting signal. We do not equate raw test
    # count with quality, but a substantial suite is stronger evidence.
    if test_file_count >= 50:
        testing_score += 3
        testing_reasons.append("Large test suite detected")
    elif test_file_count >= 10:
        testing_score += 2
        testing_reasons.append("Substantial test suite detected")
    elif test_file_count >= 3:
        testing_score += 1
        testing_reasons.append("Multiple test files detected")

    if _has_additional_testing_tool(config_text):
        testing_score += 2
        testing_reasons.append("Additional testing tools detected")

    if has_integration_tests:
        testing_score += 2
        testing_reasons.append("Integration/end-to-end tests detected")

    testing_score = min(testing_score, 20)

    if testing_score >= 16:
        strengths.append("Strong automated testing infrastructure detected.")
    elif testing_score >= 10:
        strengths.append("Solid testing infrastructure detected.")
    else:
        improvements.append("Improve automated testing infrastructure.")

    breakdown["Testing"] = {
        "score": testing_score,
        "max_score": 20,
        "reason": (
            ", ".join(testing_reasons)
            if testing_reasons
            else "Limited testing infrastructure detected."
        ),
    }
    overall += testing_score

    # =======================================================================
    # 4. DEVOPS / CI-CD - 15
    # =======================================================================
    devops_score = 0
    devops_reasons = []

    devops = list(tech_stack.get("devops", []))
    workflow_text, workflow_files = _workflow_text(repo_path)

    if workflow_files:
        devops_score += 3
        devops_reasons.append(
            f"CI/CD workflows detected ({len(workflow_files)})"
        )
        strengths.append("CI/CD pipeline configured.")
    else:
        improvements.append("Consider adding automated CI/CD.")

    if any(
        keyword in workflow_text
        for keyword in (
            "pytest",
            "npm test",
            "npm run test",
            "yarn test",
            "pnpm test",
            "vitest",
            "jest",
            "make test",
            "make ci",
            "tox",
        )
    ):
        devops_score += 3
        devops_reasons.append("Automated tests run in CI.")
        strengths.append("Automated testing integrated into CI.")

    if any(
        keyword in workflow_text
        for keyword in (
            "ruff",
            "eslint",
            "flake8",
            "black",
            "pylint",
            "pre-commit",
        )
    ):
        devops_score += 2
        devops_reasons.append("Code quality checks run in CI.")

    if any(
        keyword in workflow_text
        for keyword in (
            "pyright",
            "mypy",
            "tsc",
            "typecheck",
        )
    ):
        devops_score += 2
        devops_reasons.append("Type checking run in CI.")

    if "matrix:" in workflow_text:
        devops_score += 1
        devops_reasons.append("Multi-environment CI matrix configured.")

    if any(
        keyword in workflow_text
        for keyword in (
            "upload-artifact",
            "download-artifact",
            "python -m build",
            "uv build",
            "npm run build",
            "npm build",
        )
    ):
        devops_score += 2
        devops_reasons.append("Automated build/artifact pipeline configured.")

    if any(
        keyword in workflow_text
        for keyword in (
            "pypi",
            "npm publish",
            "gh release",
            "create-release",
            "release",
            "deploy",
            "vercel",
        )
    ):
        devops_score += 1
        devops_reasons.append("Release/deployment automation detected.")

    # Docker is useful evidence, but its absence is NOT a negative score.
    if docker.get("files"):
        devops_score += 1
        devops_reasons.append("Docker support detected.")
        strengths.append("Docker support detected.")

    devops_score = min(devops_score, 15)

    if devops_score >= 12:
        strengths.append("Strong CI/CD and DevOps practices detected.")
    elif devops_score < 6:
        improvements.append("Improve CI/CD automation.")

    breakdown["DevOps"] = {
        "score": devops_score,
        "max_score": 15,
        "reason": (
            ", ".join(devops_reasons)
            if devops_reasons
            else "No significant DevOps automation detected."
        ),
    }
    overall += devops_score

    # =======================================================================
    # 5. STRUCTURE - 15
    # =======================================================================
    structure_score = 0
    structure_reasons = []

    if "src" in folder_set or "source code" in feature_set:
        structure_score += 3
        structure_reasons.append("Dedicated source directory")

    if (
    "tests" in folder_set
    or "test" in folder_set
    or "testing" in feature_set
    ):
        structure_score += 3
        structure_reasons.append("Dedicated test directory")

    if "docs" in folder_set or "documentation" in feature_set:
        structure_score += 2
        structure_reasons.append("Documentation directory")

    if ".github" in folder_set or "github actions" in feature_set:
        structure_score += 2
        structure_reasons.append("CI/CD configuration")

    if (
        "config" in folder_set
        or "configs" in folder_set
        or "configuration" in feature_set
    ):
        structure_score += 1
        structure_reasons.append("Configuration separated")

    if (
        "services" in folder_set
        or "utils" in folder_set
        or "utility functions" in feature_set
        or "services" in feature_set
    ):
        structure_score += 1
        structure_reasons.append("Reusable service/utility organization")

    if (
        "public" in folder_set
        or "public assets" in feature_set
        or "static assets" in feature_set
    ):
        structure_score += 1
        structure_reasons.append("Static/public asset separation")

    if "examples" in folder_set or "example projects" in feature_set:
        structure_score += 1
        structure_reasons.append("Example projects separated")

    if (
        "packages" in folder_set
        or "libs" in folder_set
        or "shared" in folder_set
        or "shared modules" in feature_set
        or "library" in feature_set
    ):
        structure_score += 1
        structure_reasons.append("Modular/package organization")

    structure_score = min(structure_score, 15)

    if structure_score >= 12:
        strengths.append("Strong repository organization detected.")
    elif structure_score >= 8:
        strengths.append("Good repository organization.")
    else:
        improvements.append("Improve project folder organization.")

    breakdown["Structure"] = {
        "score": structure_score,
        "max_score": 15,
        "reason": (
            ", ".join(structure_reasons)
            if structure_reasons
            else "No major structural organization patterns detected."
        ),
    }
    overall += structure_score

    # =======================================================================
    # 6. LICENSE & GOVERNANCE - 5
    # =======================================================================
    license_name = str(license_info.get("name") or "").strip()

    recognized_license = (
        license_name
        and license_name.lower() not in {
            "unknown",
            "none",
            "not detected",
            "no license",
            "null",
        }
    )

    license_score = 0
    governance_reasons = []

    if recognized_license:
        license_score += 3
        governance_reasons.append(f"{license_name} license detected.")
        strengths.append(f"{license_name} license detected.")
    else:
        improvements.append("Add an open-source license.")

    if _has_any_file(
        repo_path,
        (
            "pyproject.toml",
            "setup.py",
            "setup.cfg",
            "package.json",
        ),
    ):
        license_score += 1
        governance_reasons.append("Project/package metadata detected")

    if _has_any_file(
        repo_path,
        (
            "AUTHORS",
            "AUTHORS.md",
            "AUTHORS.rst",
            "CONTRIBUTING.md",
            "CONTRIBUTING.rst",
            "CODEOWNERS",
            "HISTORY.md",
            "HISTORY.rst",
            "CHANGES.md",
            "CHANGES.rst",
            "CHANGELOG.md",
        ),
    ):
        license_score += 1
        governance_reasons.append(
            "Project governance/release documentation detected"
        )

    license_score = min(license_score, 5)

    breakdown["License"] = {
        "score": license_score,
        "max_score": 5,
        "reason": ", ".join(governance_reasons)
        if governance_reasons
        else "No license or governance evidence detected.",
    }
    overall += license_score

    # =======================================================================
    # 7. SECURITY - 15
    # =======================================================================
    #
    # Security starts from positive controls. Missing SECURITY.md is not a
    # major penalty because it is not universally required. Actual sensitive
    # files/risk evidence can reduce the score.
    # =======================================================================
    security_score = 0
    security_reasons = []

    if security["repository"]["gitignore"]:
        security_score += 2
        security_reasons.append(".gitignore detected")
    else:
        security_reasons.append("Missing .gitignore")

    if security["policy"]["present"]:
        security_score += 1
        security_reasons.append("SECURITY.md detected")

    if security["automation"]["dependabot"]:
        security_score += 2
        security_reasons.append("Dependabot enabled")
        strengths.append("Dependabot configured.")

    if security["automation"]["codeql"]:
        security_score += 2
        security_reasons.append("CodeQL enabled")
        strengths.append("CodeQL security scanning enabled.")

    if security["automation"]["secret_scanning"]:
        security_score += 2
        security_reasons.append("Secret scanning enabled")
        strengths.append("Secret scanning enabled.")

    # Safe environment handling gets one point when no production/local
    # environment file is exposed.
    environment_files = security["sensitive_files"].get("environment", [])
    risky_environment_files = [
        item for item in environment_files
        if item.get("production") or item.get("local")
    ]

    if not risky_environment_files:
        security_score += 1
        security_reasons.append("No production/local environment files detected")
    else:
        security_reasons.append("Production/local environment files detected")

    # Three points represent a clean sensitive-file state.
    if (
        not security["sensitive_files"]["credentials"]
        and not security["sensitive_files"]["keys"]
        and not security["sensitive_files"].get("docker_secrets")
        and not security["sensitive_files"].get("kubernetes_secrets")
    ):
        security_score += 5
        security_reasons.append("No credential/key/secret files detected")
    else:
        if security["sensitive_files"]["credentials"]:
            security_score -= 5
            security_reasons.append("Credential files detected")

        if security["sensitive_files"]["keys"]:
            security_score -= 5
            security_reasons.append("Private key files detected")

        if security["sensitive_files"].get("docker_secrets"):
            security_score -= 2
            security_reasons.append("Docker secret files detected")

        if security["sensitive_files"].get("kubernetes_secrets"):
            security_score -= 2
            security_reasons.append("Kubernetes secret files detected")

    # Risk level is a summary of detector evidence, so we do not apply a
    # second independent penalty for it. This prevents double-counting.
    security_score = max(0, min(security_score, 15))

    if security_score >= 12:
        strengths.append("Strong security practices detected.")
    elif security_score >= 8:
        strengths.append("Good security practices detected.")
    elif security_score >= 5:
        strengths.append("Basic security practices detected.")
    else:
        improvements.append("Improve repository security practices.")

    breakdown["Security"] = {
        "score": security_score,
        "max_score": 15,
        "reason": ", ".join(security_reasons),
    }
    overall += security_score

    # =======================================================================
    # Final result
    # =======================================================================
    return {
        "overall_score": overall,
        "grade": get_grade(overall),
        "breakdown": breakdown,
        "strengths": sorted(set(strengths)),
        "improvements": sorted(set(improvements)),
    }