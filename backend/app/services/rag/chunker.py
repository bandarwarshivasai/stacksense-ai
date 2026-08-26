import os
from pathlib import Path

from app.services.rag.config import (
    CHUNK_LINES,
    CHUNK_OVERLAP_LINES,
    EXCLUDED_DIRECTORIES,
    EXCLUDED_EXTENSIONS,
    MAX_FILE_SIZE_BYTES,
)
from app.services.rag.models import RepositoryChunk


LANGUAGE_BY_EXTENSION = {
    ".py": "Python",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".java": "Java",
    ".c": "C",
    ".h": "C",
    ".cpp": "C++",
    ".cc": "C++",
    ".cxx": "C++",
    ".cs": "C#",
    ".go": "Go",
    ".rs": "Rust",
    ".rb": "Ruby",
    ".php": "PHP",
    ".swift": "Swift",
    ".kt": "Kotlin",
    ".kts": "Kotlin",
    ".scala": "Scala",
    ".sh": "Shell",
    ".bash": "Shell",
    ".sql": "SQL",
    ".html": "HTML",
    ".htm": "HTML",
    ".css": "CSS",
    ".scss": "SCSS",
    ".sass": "Sass",
    ".less": "Less",
    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".xml": "XML",
    ".toml": "TOML",
    ".md": "Markdown",
    ".mdx": "MDX",
    ".txt": "Text",
}


SPECIAL_FILENAMES = {
    "dockerfile": "Dockerfile",
    "makefile": "Makefile",
    ".gitignore": "Gitignore",
    ".dockerignore": "Dockerignore",
}


def detect_language(file_path: Path) -> str:
    name = file_path.name.lower()

    if name in SPECIAL_FILENAMES:
        return SPECIAL_FILENAMES[name]

    return LANGUAGE_BY_EXTENSION.get(
        file_path.suffix.lower(),
        "Unknown",
    )


def classify_chunk(file_path: Path) -> str:
    name = file_path.name.lower()
    suffix = file_path.suffix.lower()

    if name in {
        "readme",
        "readme.md",
        "readme.txt",
        "security.md",
        "contributing.md",
        "changelog.md",
    }:
        return "documentation"

    if name in {
        "package.json",
        "requirements.txt",
        "pyproject.toml",
        "cargo.toml",
        "go.mod",
        "pom.xml",
    }:
        return "configuration"

    if ".github" in file_path.parts and "workflows" in file_path.parts:
        return "ci_cd"

    if (
        "test" in file_path.parts
        or "tests" in file_path.parts
        or "__tests__" in file_path.parts
        or ".test." in name
        or ".spec." in name
    ):
        return "test"

    if suffix in {
        ".py",
        ".js",
        ".jsx",
        ".ts",
        ".tsx",
        ".java",
        ".c",
        ".cpp",
        ".cs",
        ".go",
        ".rs",
        ".rb",
        ".php",
        ".swift",
        ".kt",
        ".kts",
        ".scala",
    }:
        return "source_code"

    return "text"


def _is_excluded(
    relative_path: Path,
    size: int,
) -> bool:
    if size > MAX_FILE_SIZE_BYTES:
        return True

    excluded_directories = {
        name.lower()
        for name in EXCLUDED_DIRECTORIES
    }

    if any(
        part.lower() in excluded_directories
        for part in relative_path.parts
    ):
        return True

    if relative_path.suffix.lower() in EXCLUDED_EXTENSIONS:
        return True

    return False


def _read_text(
    file_path: Path,
) -> str | None:
    try:
        return file_path.read_text(
            encoding="utf-8",
            errors="ignore",
        )
    except (OSError, UnicodeError):
        return None


def _chunk_lines(
    lines: list[str],
    chunk_size: int,
    overlap: int,
):
    if not lines:
        return

    start = 0
    total = len(lines)

    while start < total:
        end = min(
            start + chunk_size,
            total,
        )

        content = "".join(
            lines[start:end]
        )

        if content.strip():
            yield (
                start + 1,
                end,
                content,
            )

        if end >= total:
            break

        next_start = end - overlap

        if next_start <= start:
            next_start = end

        start = next_start


def chunk_repository(
    repo_path: str,
) -> list[RepositoryChunk]:

    repository_root = Path(
        repo_path
    ).resolve()

    repository_name = (
        repository_root.name
    )

    chunks: list[RepositoryChunk] = []

    excluded_directories = {
        item.lower()
        for item in EXCLUDED_DIRECTORIES
    }

    for root, dirs, files in os.walk(
        repository_root
    ):
        # Prevent os.walk from descending
        # into excluded directories.
        dirs[:] = [
            directory
            for directory in dirs
            if directory.lower()
            not in excluded_directories
        ]

        root_path = Path(root)

        for filename in files:
            file_path = (
                root_path / filename
            )

            try:
                relative_path = (
                    file_path.relative_to(
                        repository_root
                    )
                )

                size = file_path.stat().st_size

            except OSError:
                continue

            # Skip excluded files/directories
            # and files exceeding the size limit.
            if _is_excluded(
                relative_path,
                size,
            ):
                continue

            # Skip individual test/spec files.
            #
            # This handles test files that are not
            # located inside test/ or tests/ directories.
            filename_lower = filename.lower()

            if (
                ".test." in filename_lower
                or ".spec." in filename_lower
                or filename_lower.endswith(
                    "_test.py"
                )
                or filename_lower.endswith(
                    "_test.go"
                )
                or filename_lower.endswith(
                    "_test.rs"
                )
            ):
                continue

            content = _read_text(
                file_path
            )

            if (
                not content
                or not content.strip()
            ):
                continue

            lines = content.splitlines(
                keepends=True
            )

            for (
                start_line,
                end_line,
                chunk_content,
            ) in _chunk_lines(
                lines,
                CHUNK_LINES,
                CHUNK_OVERLAP_LINES,
            ):
                chunks.append(
                    RepositoryChunk(
                        repository=repository_name,
                        file_path=str(
                            file_path
                        ),
                        relative_path=(
                            relative_path.as_posix()
                        ),
                        content=chunk_content,
                        start_line=start_line,
                        end_line=end_line,
                        language=detect_language(
                            file_path
                        ),
                        chunk_type=classify_chunk(
                            relative_path
                        ),
                    )
                )

    return chunks