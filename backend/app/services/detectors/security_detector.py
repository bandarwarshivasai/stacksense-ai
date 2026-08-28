from pathlib import Path

SECURITY_FILES = [
    "SECURITY.md",
]

ENVIRONMENT_FILES = [
    ".env",
    ".env.local",
    ".env.development",
    ".env.production",
    ".env.test",
    ".env.example",
]

KEY_EXTENSIONS = {
    ".pem",
    ".key",
    ".p12",
    ".pfx",
    ".jks",
    ".keystore",
}

CREDENTIAL_FILES = [
    "credentials.json",
    "service-account.json",
    "firebase-adminsdk.json",
    "google-credentials.json",
    "aws-credentials",
    ".npmrc",
    ".pypirc",
]

CREDENTIAL_TYPES = {
    "credentials.json": "Generic Credentials",
    "service-account.json": "Google Service Account",
    "firebase-adminsdk.json": "Firebase Admin SDK",
    "google-credentials.json": "Google Credentials",
    "aws-credentials": "AWS Credentials",
    ".npmrc": "NPM Registry Credentials",
    ".pypirc": "PyPI Credentials",
}

CERTIFICATE_EXTENSIONS = {
    ".crt",
    ".cer",
    ".csr",
}

DOCKER_SECRET_FILES = [
    "docker-secret.yml",
    "docker-secret.yaml",
]

KUBERNETES_SECRET_FILES = [
    "secret.yaml",
    "secret.yml",
]
# --------------------------------------------------
# Known non-production / test fixture directories
# --------------------------------------------------

SECURITY_FIXTURE_DIRS = {
    "test",
    "tests",
    "__tests__",
    "fixtures",
    "fixture",
    "examples",
    "example",
    "samples",
    "sample",
    "demo",
    "demos",
    "benchmark",
    "benchmarks",
}

def is_security_fixture(file: Path, repo: Path) -> bool:
    """
    Determine whether a sensitive-looking file belongs to a
    known test/example/fixture directory.

    Such files are commonly used for automated tests and should
    not automatically be treated as production secrets.
    """

    try:
        relative_path = file.relative_to(repo)
    except ValueError:
        return False

    parts = {
        part.lower()
        for part in relative_path.parts[:-1]
    }

    return bool(parts.intersection(SECURITY_FIXTURE_DIRS))


def detect_security(repo_path: str, deep_scan: bool = True):

    repo = Path(repo_path)

    result = {
        "policy": {
            "present": False,
            "file": None
        },
        "automation": {
            "dependabot": False,
            "codeql": False,
            "secret_scanning": False
        },
        "repository": {
            "gitignore": False
        },
        "sensitive_files": {
            "environment": [],
            "keys": [],
            "certificates": [],
            "credentials": [],
            "docker_secrets": [],
            "kubernetes_secrets": []
        },
        "risk": {
            "score": 0,
            "level": "Low",
            "issues": [],
            "summary": ""
        }
    }

    # --------------------------------------------------
    # SECURITY.md
    # --------------------------------------------------

    for file in SECURITY_FILES:
        path = repo / file

        if path.exists():
            result["policy"]["present"] = True
            result["policy"]["file"] = str(path)

    # --------------------------------------------------
    # .gitignore
    # --------------------------------------------------

    if (repo / ".gitignore").exists():
        result["repository"]["gitignore"] = True
    else:
        result["risk"]["issues"].append("Missing .gitignore")

    # --------------------------------------------------
    # Direct GitHub Security Files
    # --------------------------------------------------

    if (repo / ".github" / "dependabot.yml").exists() or \
       (repo / ".github" / "dependabot.yaml").exists():
        result["automation"]["dependabot"] = True

    if (repo / ".github" / "codeql.yml").exists() or \
       (repo / ".github" / "codeql.yaml").exists():
        result["automation"]["codeql"] = True

    # --------------------------------------------------
    # GitHub Workflows
    # --------------------------------------------------

    workflows = repo / ".github" / "workflows"

    if workflows.exists():

        for wf in workflows.rglob("*"):

            if not wf.is_file():
                continue

            try:
                text = wf.read_text(
                    encoding="utf-8",
                    errors="ignore"
                ).lower()

                if "dependabot" in text:
                    result["automation"]["dependabot"] = True

                if "codeql" in text:
                    result["automation"]["codeql"] = True

                if "secret" in text and "scan" in text:
                    result["automation"]["secret_scanning"] = True

            except Exception:
                pass

    # --------------------------------------------------
    # Scan Repository
    # --------------------------------------------------

    if deep_scan:

        for file in repo.rglob("*"):

            if not file.is_file():
                continue

            name = file.name.lower()

            # --------------------------------------------------
            # Environment Files
            # --------------------------------------------------

            if name in ENVIRONMENT_FILES:

                fixture = is_security_fixture(
                    file,
                    repo
                )

                result["sensitive_files"]["environment"].append({
                    "file": str(file),
                    "filename": file.name,
                    "example": ".example" in name,
                    "production": ".production" in name,
                    "development": ".development" in name,
                    "test": ".test" in name,
                    "local": ".local" in name,
                    "fixture": fixture
                })

            # --------------------------------------------------
            # Private Keys
            # --------------------------------------------------

            if file.suffix.lower() in KEY_EXTENSIONS:

                if not is_security_fixture(file, repo):

                    result["sensitive_files"]["keys"].append({
                        "file": str(file),
                        "filename": file.name,
                        "extension": file.suffix.lower(),
                        "encrypted": file.suffix.lower() in {
                            ".p12",
                            ".pfx",
                            ".jks",
                            ".keystore"
                        }
                    })

            # --------------------------------------------------
            # Certificates
            # --------------------------------------------------

            if file.suffix.lower() in CERTIFICATE_EXTENSIONS:

                if not is_security_fixture(file, repo):

                    result["sensitive_files"]["certificates"].append({
                        "file": str(file),
                        "filename": file.name,
                        "extension": file.suffix.lower()
                    })

            # --------------------------------------------------
            # Credential Files
            # --------------------------------------------------

            if name in CREDENTIAL_FILES:

                is_actual_credential = True

                # .npmrc is commonly used for normal npm configuration.
                # Treat it as a credential only when authentication
                # configuration is actually present.
                if name == ".npmrc":

                    try:
                        content = file.read_text(
                            encoding="utf-8",
                            errors="ignore"
                        ).lower()

                        npm_auth_indicators = [
                            "_authtoken",
                            "_auth=",
                            "_auth ",
                            "username=",
                            "password=",
                            "always-auth=true",
                        ]

                        is_actual_credential = any(
                            indicator in content
                            for indicator in npm_auth_indicators
                        )

                    except Exception:
                        is_actual_credential = False

                if is_actual_credential:

                    result["sensitive_files"]["credentials"].append({
                        "file": str(file),
                        "filename": file.name,
                        "type": CREDENTIAL_TYPES.get(
                            name,
                            "Unknown"
                        )
                    })

            # --------------------------------------------------
            # Docker Secrets
            # --------------------------------------------------

            if name in DOCKER_SECRET_FILES:

                result["sensitive_files"]["docker_secrets"].append({
                    "file": str(file),
                    "filename": file.name
                })

            # --------------------------------------------------
            # Kubernetes Secrets
            # --------------------------------------------------

            if name in KUBERNETES_SECRET_FILES:

                result["sensitive_files"]["kubernetes_secrets"].append({
                    "file": str(file),
                    "filename": file.name
                })

    # --------------------------------------------------
    # Risk Assessment
    # --------------------------------------------------

    issues = result["risk"]["issues"]

    if result["sensitive_files"]["keys"]:
        issues.append(
            "Private key files detected"
        )

    if result["sensitive_files"]["credentials"]:
        issues.append(
            "Credential files detected"
        )

    score = len(issues)

    result["risk"]["score"] = score

    if score >= 5:

        result["risk"]["level"] = "High"

        result["risk"]["summary"] = (
            "Multiple security risks detected. "
            "Review sensitive files and repository configuration."
        )

    elif score >= 2:

        result["risk"]["level"] = "Medium"

        result["risk"]["summary"] = (
            "Some security improvements are recommended."
        )

    else:

        result["risk"]["level"] = "Low"

        result["risk"]["summary"] = (
            "Repository follows basic security practices."
        )

    return result