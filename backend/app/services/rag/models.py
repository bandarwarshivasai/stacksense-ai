from dataclasses import dataclass, field
from typing import Any


@dataclass
class RepositoryChunk:
    repository: str
    file_path: str
    relative_path: str
    content: str
    start_line: int
    end_line: int
    language: str
    chunk_type: str
    metadata: dict[str, Any] = field(default_factory=dict)

    def to_metadata(self) -> dict[str, Any]:
        return {
            "repository": self.repository,
            "file_path": self.file_path,
            "relative_path": self.relative_path,
            "start_line": self.start_line,
            "end_line": self.end_line,
            "language": self.language,
            "chunk_type": self.chunk_type,
            **self.metadata,
        }