def generate_repository_summary(context):
    tech = context.get("tech_stack", {})
    quality = context.get("quality", {})
    architecture = context.get("architecture", [])
    repository_features = context.get("repository_features", [])
    security = context.get("security", {})
    license_info = context.get("license", {})
    docker = context.get("docker", {})
    cicd = context.get("cicd", {})

    languages = tech.get("languages", [])
    frontend = tech.get("frontend", [])
    backend = tech.get("backend", [])
    testing = tech.get("testing", [])

    summary = []

    # --------------------------------------------------
    # Project Type
    # --------------------------------------------------

    if frontend:
        summary.append(
            f"This repository is a {', '.join(frontend)}-based frontend project."
        )
    elif backend:
        summary.append(
            f"This repository is a {', '.join(backend)} backend project."
        )
    else:
        summary.append(
            "This repository contains a software project."
        )

    # --------------------------------------------------
    # Languages
    # --------------------------------------------------

    if languages:
        summary.append(
            f"It is primarily built using {', '.join(languages)}."
        )

    # --------------------------------------------------
    # Architecture
    # --------------------------------------------------

    if architecture:
        architecture_names = architecture[:3]

        if len(architecture_names) == 1:
            name = str(architecture_names[0])

            if name.lower().endswith("architecture"):
                summary.append(f"It follows a {name}.")
            else:
                summary.append(f"It follows a {name} architecture.")
        else:
            formatted = []

            for name in architecture_names:
                name = str(name)

                if name.lower().endswith("architecture"):
                    formatted.append(name)
                else:
                    formatted.append(f"{name} architecture")

            summary.append(
                f"It follows {', '.join(formatted)}."
            )

    # --------------------------------------------------
    # Repository Organization
    # --------------------------------------------------

    if repository_features:
        summary.append(
            "The repository contains "
            + ", ".join(repository_features[:5])
            + "."
        )

    # --------------------------------------------------
    # Testing
    # --------------------------------------------------

    if testing:
        summary.append(
            f"Testing is implemented using {', '.join(testing)}."
        )

    testing_quality = quality.get("breakdown", {}).get("Testing", {})

    if testing_quality.get("score", 0) >= 15:
        summary.append(
        "The repository has strong automated testing infrastructure."
    )
    elif testing_quality.get("score", 0) >= 10:
        summary.append(
            "The repository has a solid testing setup."
        )

    # --------------------------------------------------
    # CI/CD
    # --------------------------------------------------

    if cicd.get("files"):
        summary.append(
            "A CI/CD pipeline is configured."
        )

    devops_quality = quality.get("breakdown", {}).get("DevOps", {})

    if devops_quality.get("score", 0) >= 12:
        summary.append(
            "The repository demonstrates strong DevOps practices."
        )

    # --------------------------------------------------
    # Security
    # --------------------------------------------------

    security_policy = security.get("policy", {})
    automation = security.get("automation", {})
    risk = security.get("risk", {})

    if security_policy.get("present"):
        summary.append(
            "The repository includes a security policy."
        )

    security_controls = []

    if automation.get("dependabot"):
        security_controls.append("Dependabot")

    if automation.get("codeql"):
        security_controls.append("CodeQL")

    if automation.get("secret_scanning"):
        security_controls.append("secret scanning")

    if security_controls:
        summary.append(
            "Security automation includes "
            + ", ".join(security_controls)
            + "."
        )

    risk_level = str(
        risk.get("level") or ""
    ).strip()

    if risk_level:
        summary.append(
            f"The detected security risk level is {risk_level}."
        )

    # --------------------------------------------------
    # Docker
    # --------------------------------------------------

    if docker.get("files"):
        summary.append(
            "Docker support is available."
        )

    # --------------------------------------------------
    # License
    # --------------------------------------------------

    license_name = str(
        license_info.get("name") or ""
    ).strip()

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

    if recognized_license:
        summary.append(
            f"It is released under the {license_name} license."
        )
    else:
        summary.append(
            "No recognized open-source license was detected."
        )

    # --------------------------------------------------
    # Quality
    # --------------------------------------------------

    if quality:
        score = quality.get("overall_score")
        grade = quality.get("grade")

        if score is not None and grade:
            summary.append(
                f"The overall repository quality is rated "
                f"{grade} ({score}/100)."
            )

    # --------------------------------------------------
    # Strengths
    # --------------------------------------------------

    strengths = quality.get("strengths", [])

    if strengths:
        summary.append(
            "Key strengths include "
            + "; ".join(strengths[:3])
            + "."
        )

    # --------------------------------------------------
    # Improvements
    # --------------------------------------------------

    improvements = quality.get("improvements", [])

    if improvements:
        summary.append(
            "Main improvement areas include "
            + "; ".join(improvements[:2])
            + "."
        )

    return {
        "summary": " ".join(summary).replace("testinginfrastructure", "testing infrastructure")
        .replace("It isreleased", "It is released")
        .replace("..", ".")
    }