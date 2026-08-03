import json
import os


LICENSE_SIGNATURES = {
    "MIT License": "MIT",
    "Apache License": "Apache-2.0",
    "GNU GENERAL PUBLIC LICENSE Version 3": "GPL-3.0",
    "GNU GENERAL PUBLIC LICENSE Version 2": "GPL-2.0",
    "Mozilla Public License": "MPL-2.0",
    "BSD 3-Clause": "BSD-3-Clause",
    "BSD 2-Clause": "BSD-2-Clause",
    "ISC License": "ISC",
    "The Unlicense": "Unlicense",
    "GNU AFFERO GENERAL PUBLIC LICENSE": "AGPL-3.0",
}


def detect_license(repo_path: str):

    # --------------------------------------------------
    # 1. Check package.json
    # --------------------------------------------------

    package_json = os.path.join(repo_path, "package.json")

    if os.path.isfile(package_json):

        try:
            with open(package_json, "r", encoding="utf-8") as file:
                data = json.load(file)

            license_name = data.get("license")

            if license_name:
                return {
                    "license": {
                        "name": license_name,
                        "source": "package.json",
                        "file": package_json
                    }
                }

        except Exception:
            pass

    # --------------------------------------------------
    # 2. Check LICENSE files
    # --------------------------------------------------

    license_files = [
        "LICENSE",
        "LICENSE.md",
        "LICENSE.txt",
        "COPYING",
        "COPYING.md",
    ]

    for filename in license_files:

        path = os.path.join(repo_path, filename)

        if not os.path.isfile(path):
            continue

        try:

            with open(path, "r", encoding="utf-8", errors="ignore") as file:
                content = file.read()

            for signature, name in LICENSE_SIGNATURES.items():

                if signature.lower() in content.lower():

                    return {
                        "license": {
                            "name": name,
                            "source": filename,
                            "file": path
                        }
                    }

        except Exception:
            pass

    # --------------------------------------------------
    # 3. Nothing found
    # --------------------------------------------------

    return {
        "license": {
            "name": "Unknown",
            "source": None,
            "file": None
        }
    }