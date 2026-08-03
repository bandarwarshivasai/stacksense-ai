from app.services.detectors.dependency_reader import read_package_dependencies
from app.services.detectors.dependency_mappings import TECHNOLOGY_TO_PACKAGE


def generate_evidence(repo_path, tech_stack):
    evidence = {}

    # Technologies detected by StackSense AI
    detected_technologies = set()

    for category in tech_stack.values():
        detected_technologies.update(category)

    # Read all package.json files once
    packages = read_package_dependencies(repo_path)

    

    for package in packages:

        dependencies = {}
        dependencies.update(package.get("dependencies", {}))
        dependencies.update(package.get("dev_dependencies", {}))
        dependencies.update(package.get("peer_dependencies", {}))

        for technology in detected_technologies:

            package_name = TECHNOLOGY_TO_PACKAGE.get(technology)

            if not package_name:
                continue

            if package_name in dependencies and technology not in evidence:

                evidence[technology] = {
                    "found_in": package["package_file"],
                    "matched": package_name,
                    "version": dependencies[package_name]
                }

    return evidence