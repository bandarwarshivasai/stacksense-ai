def generate_recommendations(context):
    """
    Generate repository improvement recommendations
    using detected repository evidence and quality scores.
    """

    recommendations = []

    docker = context.get("docker", {})
    cicd = context.get("cicd", {})
    security = context.get("security", {})
    license_info = context.get("license", {})
    quality = context.get("quality", {})
    tech_stack = context.get("tech_stack", {})

    breakdown = quality.get("breakdown", {})

    # --------------------------------------------------
    # Documentation
    # --------------------------------------------------

    documentation = breakdown.get("Documentation", {})

    if documentation.get("score", 15) < 7:
        recommendations.append({
            "category": "Documentation",
            "priority": "High",
            "title": "Improve Repository Documentation",
            "description": (
                "Expand the README with project purpose, installation, "
                "usage, configuration, development, and API guidance."
            )
        })

    # --------------------------------------------------
    # Architecture
    # --------------------------------------------------

    architecture = breakdown.get("Architecture", {})

    if architecture.get("score", 15) < 8:
        recommendations.append({
            "category": "Architecture",
            "priority": "Medium",
            "title": "Improve Architectural Organization",
            "description": (
                "Strengthen separation of concerns and organize source "
                "modules according to clear architectural responsibilities."
            )
        })

    # --------------------------------------------------
    # Testing
    # --------------------------------------------------

    testing = breakdown.get("Testing", {})

    if not tech_stack.get("testing"):
        recommendations.append({
            "category": "Testing",
            "priority": "High",
            "title": "Add Automated Testing",
            "description": (
                "Introduce unit and integration tests to improve "
                "software reliability."
            )
        })
    elif testing.get("score", 0) < 12:
        recommendations.append({
            "category": "Testing",
            "priority": "Medium",
            "title": "Strengthen Test Coverage",
            "description": (
                "Expand the existing test suite and improve coverage "
                "across important application components."
            )
        })

    # --------------------------------------------------
    # DevOps / CI-CD
    # --------------------------------------------------

    devops = breakdown.get("DevOps", {})

    if not cicd.get("files"):
        recommendations.append({
            "category": "DevOps",
            "priority": "High",
            "title": "Configure CI/CD",
            "description": (
                "Set up automated CI/CD workflows for testing, "
                "quality checks, and deployment."
            )
        })
    elif devops.get("score", 0) < 10:
        recommendations.append({
            "category": "DevOps",
            "priority": "Medium",
            "title": "Strengthen CI/CD Automation",
            "description": (
                "Expand the existing CI/CD pipeline with additional "
                "quality checks, testing, or deployment automation."
            )
        })

    # --------------------------------------------------
    # Docker
    # --------------------------------------------------

    if not docker.get("files"):
        recommendations.append({
            "category": "DevOps",
            "priority": "Low",
            "title": "Consider Docker Support",
            "description": (
                "Add containerization when consistent deployment "
                "environments would benefit the project."
            )
        })

    # --------------------------------------------------
    # Security
    # --------------------------------------------------

    security_quality = breakdown.get("Security", {})
    automation = security.get("automation", {})

    if not automation.get("codeql"):
        recommendations.append({
            "category": "Security",
            "priority": "Medium",
            "title": "Enable CodeQL",
            "description": (
                "Use GitHub CodeQL analysis to identify potential "
                "security vulnerabilities in the codebase."
            )
        })

    if not automation.get("secret_scanning"):
        recommendations.append({
            "category": "Security",
            "priority": "Medium",
            "title": "Enable Secret Scanning",
            "description": (
                "Enable secret scanning to help detect accidentally "
                "committed credentials and sensitive tokens."
            )
        })

    if not security.get("policy", {}).get("present"):
        recommendations.append({
            "category": "Security",
            "priority": "Low",
            "title": "Add SECURITY.md",
            "description": (
                "Provide security reporting and responsible disclosure "
                "guidelines for the repository."
            )
        })

    if security_quality.get("score", 15) < 8:
        recommendations.append({
            "category": "Security",
            "priority": "High",
            "title": "Improve Repository Security",
            "description": (
                "Strengthen repository security controls such as "
                "security policies, automated scanning, and secret protection."
            )
        })

    # --------------------------------------------------
    # License
    # --------------------------------------------------

    if not license_info.get("name"):
        recommendations.append({
            "category": "Legal",
            "priority": "Medium",
            "title": "Add an Open Source License",
            "description": (
                "Include a LICENSE file to clearly define how "
                "the project may be used and distributed."
            )
        })

    # --------------------------------------------------
    # Overall Quality
    # --------------------------------------------------

    overall_score = quality.get("overall_score", 100)

    if overall_score < 60:
        improvements = quality.get("improvements", [])

        description = (
            "; ".join(improvements[:3])
            if improvements
            else "Address the highest-impact repository quality gaps."
        )

        recommendations.append({
            "category": "Quality",
            "priority": "High",
            "title": "Address Major Quality Gaps",
            "description": description
        })
    elif overall_score < 80:
        improvements = quality.get("improvements", [])

        if improvements:
            recommendations.append({
                "category": "Quality",
                "priority": "Medium",
                "title": "Improve Overall Repository Quality",
                "description": "; ".join(improvements[:3])
            })

    return recommendations