import os
from typing import Dict


def get_grade(score: int):
    if score >= 90:
        return "A+"
    elif score >= 80:
        return "A"
    elif score >= 70:
        return "B"
    elif score >= 60:
        return "C"
    elif score >= 50:
        return "D"
    else:
        return "F"


def calculate_quality_score(context: Dict):

    tech_stack = context["tech_stack"]
    architecture = context["architecture"]
    repository_features = context["repository_features"]
    folders = context["folders"]
    docker = context["docker"]
    license_info = context["license"]
    security = context["security"]
    readme = context.get("readme", {})

    overall = 0
    breakdown = {}
    strengths = []
    improvements = []

    # ----------------------------------
    # Documentation
    # ----------------------------------

    documentation = 0

    if "Documentation" in repository_features:
        documentation += 15
        strengths.append("Documentation directory detected.")
    else:
        improvements.append("Add a documentation directory.")

    repo_path = context["repo_path"]

    readme_exists = any(
        os.path.exists(os.path.join(repo_path, filename))
        for filename in [
            "README.md",
            "README.MD",
            "readme.md",
            "Readme.md",
        ]
    )

    if readme_exists:
        documentation += 5
        strengths.append("README documentation detected.")
    else:
        improvements.append("Add a comprehensive README.")

        breakdown["Documentation"] = {
            "score": documentation,
            "max_score": 20,
            "reason": f"Documentation score: {documentation}/20"
        }

        overall += documentation

        # ----------------------------------
        # Architecture
        # ----------------------------------

    patterns = len(architecture)
    features = len(repository_features)

    architecture_score = 0

    # Score architecture patterns
    architecture_score += min(patterns * 5, 10)

    # Score repository organization
    architecture_score += min(features // 2, 10)

    if architecture_score >= 15:
        strengths.append("Well-defined project architecture.")
    else:
        improvements.append("Improve project modularity.")

    breakdown["Architecture"] = {
        "score": architecture_score,
        "max_score": 20,
        "reason": f"{patterns} architecture patterns and {features} repository features detected."
    }

    overall += architecture_score

    # ----------------------------------
    # Testing
    # ----------------------------------

    testing = tech_stack.get("testing", [])
    testing_score = 15 if testing else 0

    if testing:
        strengths.append("Comprehensive testing framework detected.")
    else:
        improvements.append("Add automated testing.")

    breakdown["Testing"] = {
        "score": testing_score,
        "max_score": 15,
        "reason": ", ".join(testing) if testing else "No testing framework detected."
    }

    overall += testing_score

    # ----------------------------------
    # DevOps
    # ----------------------------------

    devops = list(tech_stack.get("devops", []))
    devops_score = 0

    if "GitHub Actions" in devops:
        devops_score += 5
        strengths.append("CI/CD pipeline configured.")

    if docker.get("files"):
        devops_score += 5
        strengths.append("Docker support detected.")
        if "Docker" not in devops:
            devops.append("Docker")
    else:
        improvements.append("Consider adding Docker support.")

    breakdown["DevOps"] = {
        "score": devops_score,
        "max_score": 10,
        "reason": ", ".join(devops) if devops else "No DevOps tooling detected."
    }

    overall += devops_score

    # ----------------------------------
    # Structure
    # ----------------------------------

    structure_score = min(len(folders), 20)

    if structure_score >= 15:
        strengths.append("Well-organized folder structure.")
    else:
        improvements.append("Improve project folder organization.")

    breakdown["Structure"] = {
        "score": structure_score,
        "max_score": 20,
        "reason": f"{len(folders)} important folders detected."
    }

    overall += structure_score

    # ----------------------------------
    # License
    # ----------------------------------

    if license_info.get("name"):
        license_score = 5
        strengths.append(f'{license_info["name"]} license detected.')
        license_reason = f'{license_info["name"]} license detected.'
    else:
        license_score = 0
        improvements.append("Add an open-source license.")
        license_reason = "No license detected."

    breakdown["License"] = {
        "score": license_score,
        "max_score": 5,
        "reason": license_reason
    }

    overall += license_score

    # ----------------------------------
    # Security
    # ----------------------------------

    security_score = 10
    security_reasons = []

    if security["policy"]["present"]:
        security_reasons.append("SECURITY.md detected")
    else:
        security_score -= 2
        security_reasons.append("Missing SECURITY.md")

    if security["repository"]["gitignore"]:
        security_reasons.append(".gitignore detected")
    else:
        security_score -= 2
        security_reasons.append("Missing .gitignore")

    if security["automation"]["dependabot"]:
        strengths.append("Dependabot configured.")
        security_reasons.append("Dependabot enabled")

    if security["automation"]["codeql"]:
        strengths.append("CodeQL security scanning enabled.")
        security_reasons.append("CodeQL enabled")

    if security["automation"]["secret_scanning"]:
        strengths.append("Secret scanning enabled.")
        security_reasons.append("Secret scanning enabled")

    if security["risk"]["level"] == "Medium":
        security_score -= 2

    if security["risk"]["level"] == "High":
        security_score -= 5

    if security["sensitive_files"]["credentials"]:
        security_score -= 3
        security_reasons.append("Credential files detected")

    if security["sensitive_files"]["keys"]:
        security_score -= 3
        security_reasons.append("Private key files detected")

    security_score = max(security_score, 0)

    if security_score >= 8:
        strengths.append("Good security practices detected.")
    else:
        improvements.append("Improve repository security practices.")

    breakdown["Security"] = {
        "score": security_score,
        "max_score": 10,
        "reason": ", ".join(security_reasons)
    }

    overall += security_score

    return {
        "overall_score": overall,
        "grade": get_grade(overall),
        "breakdown": breakdown,
        "strengths": sorted(set(strengths)),
        "improvements": sorted(set(improvements))
    }
