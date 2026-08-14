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

    # Project type
    if frontend:
        summary.append(
            f"This repository is a {', '.join(frontend)} based frontend project."
        )
    elif backend:
        summary.append(
            f"This repository is a {', '.join(backend)} backend project."
        )
    else:
        summary.append("This repository contains a software project.")

    # Languages
    if languages:
        summary.append(
            f"It is primarily built using {', '.join(languages)}."
        )

    # Architecture
    if architecture:
        summary.append(
            f"It follows {', '.join(architecture[:3])} architecture."
        )
    # Repository Features
    if repository_features:
        summary.append(
        f"The repository is well organized with features such as {', '.join(repository_features[:5])}."
    )

    # Testing
    if testing:
        summary.append(
            f"Testing is implemented using {', '.join(testing)}."
        )

    # CI/CD
    if cicd.get("files"):
        summary.append(
            "A CI/CD pipeline is configured."
        )

    # License
    if license_info.get("name"):
        summary.append(
            f"It is released under the {license_info['name']} license."
        )

    # Security
    if security.get("policy", {}).get("present"):
        summary.append(
            "The repository includes a SECURITY.md policy."
        )

    # Docker
    if docker.get("files"):
        summary.append(
            "Docker support is available."
        )
    else:
        summary.append(
            "Docker support is not configured."
        )

    # Grade
    if quality:
        summary.append(
            f"The overall repository quality is rated {quality.get('grade')} ({quality.get('overall_score')}/100)."
        )

    return {
        "summary": " ".join(summary)
    }