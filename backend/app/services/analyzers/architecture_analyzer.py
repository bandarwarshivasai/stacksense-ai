ARCHITECTURE_PATTERNS = {

    # --------------------------------------------------
    # Web application architectures
    # --------------------------------------------------

    "MVC Architecture": {
        "required": {
            "controllers",
            "models",
            "routes"
        }
    },

    "Layered Architecture": {
        "required": {
            "controllers",
            "services",
            "models"
        }
    },

    "Component-Based Architecture": {
        "required": {
            "components"
        },
        "frameworks": {
            "React",
            "Next.js",
            "Vue",
            "Angular"
        }
    },

    # --------------------------------------------------
    # Repository / package architectures
    # --------------------------------------------------

    "Monorepo": {
        "required": {
            "packages"
        }
    },

    "Source Layout Architecture": {
        "required": {
            "src"
        }
    },
    "Library Source Layout": {
        "required": {"lib"}
    },

    "Source-Test Separation": {
        "required": {
            "src",
            "tests"
        }
    },

    "Documentation-Backed Architecture": {
        "required": {
            "src",
            "docs"
        }
    },

}


def analyze_architecture(folder_names, tech_stack=None):
    """
    Detect architecture patterns based on repository
    folder structure and detected technologies.
    """

    if tech_stack is None:
        tech_stack = {}

    detected = []

    frontend = tech_stack.get("frontend", [])
    backend = tech_stack.get("backend", [])

    detected_frameworks = set(
        frontend + backend
    )

    for architecture, rule in ARCHITECTURE_PATTERNS.items():

        required = rule["required"]

        # Required folders must exist
        if not required.issubset(folder_names):
            continue

        # Framework restriction only applies to patterns
        # that explicitly define supported frameworks.
        supported_frameworks = rule.get(
            "frameworks",
            set()
        )

        if supported_frameworks:

            if not detected_frameworks.intersection(
                supported_frameworks
            ):
                continue

        detected.append(architecture)

    return sorted(detected)