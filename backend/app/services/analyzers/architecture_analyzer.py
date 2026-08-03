ARCHITECTURE_PATTERNS = {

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

    "Monorepo": {
        "required": {
            "packages"
        }
    }

}
def analyze_architecture(folder_names, tech_stack=None):
    """
    Detect architecture patterns based on the detected folders.
    """
    if tech_stack is None:
        tech_stack = {}

    detected = []
    
    frontend = tech_stack.get("frontend", [])
    backend = tech_stack.get("backend", [])

    for architecture, rule in ARCHITECTURE_PATTERNS.items():

        required = rule["required"]

        if not required.issubset(folder_names):
            continue

        supported_frameworks = rule.get("frameworks", set())

        if supported_frameworks:
            detected_frameworks = set(frontend + backend)

            if not detected_frameworks.intersection(supported_frameworks):
                continue

        detected.append(architecture)
    return sorted(detected)