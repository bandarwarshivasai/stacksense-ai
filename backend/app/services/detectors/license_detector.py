import json
import os
import re


LICENSE_SIGNATURES = {
    "mit license": "MIT",
    "permission is hereby granted, free of charge": "MIT",

    "apache license": "Apache-2.0",
    "apache license, version 2.0": "Apache-2.0",

    "gnu general public license version 3": "GPL-3.0",
    "gnu general public license version 2": "GPL-2.0",
    "gnu affero general public license": "AGPL-3.0",

    "mozilla public license": "MPL-2.0",

    "bsd 3-clause": "BSD-3-Clause",
    "bsd 2-clause": "BSD-2-Clause",
    "redistribution and use in source and binary forms": "BSD",

    "isc license": "ISC",

    "the unlicense": "Unlicense",
}


LICENSE_FILES = [
    "LICENSE",
    "LICENSE.md",
    "LICENSE.txt",
    "LICENSE.rst",
    "LICENSE.markdown",
    "COPYING",
    "COPYING.md",
    "COPYING.txt",
    "COPYING.rst",
]


def _license_from_text(content: str):
    text = content.lower()

    for signature, name in LICENSE_SIGNATURES.items():
        if signature in text:
            return name

    return None


def _check_license_file(repo_path: str):
    for filename in LICENSE_FILES:
        path = os.path.join(repo_path, filename)

        if not os.path.isfile(path):
            continue

        try:
            with open(
                path,
                "r",
                encoding="utf-8",
                errors="ignore",
            ) as file:
                content = file.read()

            license_name = _license_from_text(content)

            if license_name:
                return {
                    "name": license_name,
                    "source": filename,
                    "file": path,
                }

        except Exception:
            continue

    return None


def _check_package_json(repo_path: str):
    package_json = os.path.join(repo_path, "package.json")

    if not os.path.isfile(package_json):
        return None

    try:
        with open(
            package_json,
            "r",
            encoding="utf-8",
        ) as file:
            data = json.load(file)

        license_name = data.get("license")

        if license_name:
            return {
                "name": str(license_name),
                "source": "package.json",
                "file": package_json,
            }

    except Exception:
        pass

    return None


def _check_pyproject(repo_path: str):
    pyproject = os.path.join(repo_path, "pyproject.toml")

    if not os.path.isfile(pyproject):
        return None

    try:
        with open(
            pyproject,
            "r",
            encoding="utf-8",
            errors="ignore",
        ) as file:
            content = file.read()

        # SPDX-style declarations
        spdx_match = re.search(
            r'license\s*=\s*["\']([^"\']+)["\']',
            content,
            re.IGNORECASE,
        )

        if spdx_match:
            license_value = spdx_match.group(1).strip()

            known_licenses = {
                "MIT": "MIT",
                "Apache-2.0": "Apache-2.0",
                "GPL-2.0": "GPL-2.0",
                "GPL-3.0": "GPL-3.0",
                "AGPL-3.0": "AGPL-3.0",
                "BSD-2-Clause": "BSD-2-Clause",
                "BSD-3-Clause": "BSD-3-Clause",
                "MPL-2.0": "MPL-2.0",
                "ISC": "ISC",
                "Unlicense": "Unlicense",
            }

            if license_value in known_licenses:
                return {
                    "name": known_licenses[license_value],
                    "source": "pyproject.toml",
                    "file": pyproject,
                }

        # License file references such as:
        # license = { file = "LICENSE.txt" }
        file_match = re.search(
            r'license\s*=\s*\{[^}]*file\s*=\s*["\']([^"\']+)["\']',
            content,
            re.IGNORECASE,
        )

        if file_match:
            license_file = file_match.group(1).strip()
            license_path = os.path.join(
                repo_path,
                license_file,
            )

            if os.path.isfile(license_path):
                try:
                    with open(
                        license_path,
                        "r",
                        encoding="utf-8",
                        errors="ignore",
                    ) as license_file_handle:
                        license_content = license_file_handle.read()

                    license_name = _license_from_text(
                        license_content
                    )

                    if license_name:
                        return {
                            "name": license_name,
                            "source": "pyproject.toml",
                            "file": license_path,
                        }

                except Exception:
                    pass

    except Exception:
        pass

    return None


def detect_license(repo_path: str):

    # --------------------------------------------------
    # 1. package.json
    # --------------------------------------------------

    result = _check_package_json(repo_path)

    if result:
        return {"license": result}

    # --------------------------------------------------
    # 2. pyproject.toml
    # --------------------------------------------------

    result = _check_pyproject(repo_path)

    if result:
        return {"license": result}

    # --------------------------------------------------
    # 3. LICENSE / COPYING files
    # --------------------------------------------------

    result = _check_license_file(repo_path)

    if result:
        return {"license": result}

    # --------------------------------------------------
    # 4. Nothing recognized
    # --------------------------------------------------

    return {
        "license": {
            "name": "Unknown",
            "source": None,
            "file": None,
        }
    }