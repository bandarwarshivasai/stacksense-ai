def generate_recommendations(context):
    """
    Generate AI-powered repository improvement suggestions
    based on the repository analysis.
    """

    recommendations = []

    docker = context.get("docker", {})
    cicd = context.get("cicd", {})
    security = context.get("security", {})
    license_info = context.get("license", {})
    quality = context.get("quality", {})
    tech_stack = context.get("tech_stack", {})

    # ---------------- Docker ----------------

    if not docker.get("files"):
        recommendations.append({
            "category": "DevOps",
            "priority": "High",
            "title": "Add Docker Support",
            "description": "Create a Dockerfile and docker-compose.yml to simplify deployment and development."
        })

    # ---------------- CI/CD ----------------

    if not cicd.get("files"):
        recommendations.append({
            "category": "DevOps",
            "priority": "High",
            "title": "Configure CI/CD",
            "description": "Set up GitHub Actions or another CI/CD pipeline for automated testing and deployment."
        })

    # ---------------- Security ----------------

    automation = security.get("automation", {})

    if not automation.get("codeql"):
        recommendations.append({
            "category": "Security",
            "priority": "Medium",
            "title": "Enable CodeQL",
            "description": "Use GitHub CodeQL to automatically detect security vulnerabilities."
        })

    if not automation.get("secret_scanning"):
        recommendations.append({
            "category": "Security",
            "priority": "Medium",
            "title": "Enable Secret Scanning",
            "description": "Protect the repository by enabling secret scanning."
        })

    # ---------------- Documentation ----------------

    if not security.get("policy", {}).get("present"):
        recommendations.append({
            "category": "Documentation",
            "priority": "Low",
            "title": "Add SECURITY.md",
            "description": "Provide responsible disclosure guidelines for security researchers."
        })

    # ---------------- License ----------------

    if not license_info.get("name"):
        recommendations.append({
            "category": "Legal",
            "priority": "Medium",
            "title": "Add an Open Source License",
            "description": "Include a LICENSE file to clearly define usage rights."
        })

    # ---------------- Testing ----------------

    if not tech_stack.get("testing"):
        recommendations.append({
            "category": "Testing",
            "priority": "Medium",
            "title": "Add Automated Testing",
            "description": "Introduce unit and integration tests to improve software reliability."
        })

    # ---------------- Quality ----------------

    if quality.get("overall_score", 100) < 80:
        recommendations.append({
            "category": "Quality",
            "priority": "Medium",
            "title": "Improve Repository Quality",
            "description": "Address missing best practices to increase the overall repository quality score."
        })

    return recommendations