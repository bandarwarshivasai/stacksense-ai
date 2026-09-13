import re
from dataclasses import dataclass
from typing import Any

from app.services.rag.embedding_service import EmbeddingService
from app.services.rag.vector_store import VectorStore


@dataclass
class RetrievedEvidence:
    """
    One repository chunk returned by RAG retrieval.
    """

    repository: str
    file_path: str
    relative_path: str
    start_line: int
    end_line: int
    language: str
    chunk_type: str
    content: str
    distance: float
    semantic_similarity: float
    keyword_score: float
    type_score: float
    intent_score: float
    final_score: float

    @property
    def similarity(self) -> float:
        """
        Backward-compatible similarity property.
        """
        return self.semantic_similarity

    def to_dict(self) -> dict[str, Any]:
        return {
            "repository": self.repository,
            "file_path": self.file_path,
            "relative_path": self.relative_path,
            "start_line": self.start_line,
            "end_line": self.end_line,
            "language": self.language,
            "chunk_type": self.chunk_type,
            "content": self.content,
            "distance": self.distance,
            "semantic_similarity": self.semantic_similarity,
            "keyword_score": self.keyword_score,
            "type_score": self.type_score,
            "intent_score": self.intent_score,
            "final_score": self.final_score,
        }


class RetrievalService:
    """
    Hybrid repository retrieval service.

    Pipeline:

        User Question
             ↓
        Query Embedding
             ↓
        ChromaDB semantic retrieval
             ↓
        Candidate chunks
             ↓
        Intent-aware reranking
             ↓
        Evidence threshold
             ↓
        Final repository evidence
    """

    IMPLEMENTATION_TERMS = {
        "implement",
        "implemented",
        "implementation",
        "internally",
        "source",
        "code",
        "logic",
        "function",
        "functions",
        "method",
        "methods",
        "where",
        "location",
        "located",
        "written",
    }

    USAGE_TERMS = {
        "use",
        "usage",
        "example",
        "how",
        "setup",
        "set",
    }
    
    CONFIGURATION_TERMS = {
        "config",
        "configuration",
        "configure",
        "configured",
        "settings",
        "option",
        "options",
    }

    TESTING_TERMS = {
        "test",
        "tests",
        "testing",
        "tested",
        "coverage",
        "assert",
        "spec",
        "specification",
    }

    ARCHITECTURE_TERMS = {
        "architecture",
        "structure",
        "organized",
        "organization",
        "module",
        "modules",
        "layer",
        "layers",
        "flow",
        "design",
    }

    DOCUMENTATION_TERMS = {
        "readme",
        "documentation",
        "docs",
        "documented",
        "guide",
        "instructions",
    }
    
    TECHNOLOGY_TERMS = {
    "technology",
    "technologies",
    "tech",
    "techstack",
    "tech-stack",
    "stack",
    "framework",
    "frameworks",
    "library",
    "libraries",
    "libraries",
    "language",
    "languages",
    "dependency",
    "dependencies",
    "tools",
    "tooling",
    "runtime",
    "runtimes",
    "database",
    "databases",
}

    STOP_WORDS = {
        "the",
        "a",
        "an",
        "is",
        "are",
        "was",
        "were",
        "where",
        "what",
        "which",
        "how",
        "why",
        "when",
        "does",
        "do",
        "did",
        "in",
        "on",
        "at",
        "to",
        "of",
        "for",
        "from",
        "and",
        "or",
        "with",
        "this",
        "that",
        "it",
        "repository",
        "repo",
    }

    def __init__(
        self,
        embedding_service: EmbeddingService | None = None,
    ):
        self.embedding_service = (
            embedding_service
            if embedding_service is not None
            else EmbeddingService()
        )

        self.vector_store = VectorStore()

    # ============================================================
    # QUERY ANALYSIS
    # ============================================================

    @staticmethod
    def _tokens(text: str) -> set[str]:
        """
        Extract useful lowercase tokens from a query/path/content.
        """

        return {
            token
            for token in re.findall(
                r"[a-zA-Z0-9_.$-]+",
                text.lower(),
            )
            if token not in RetrievalService.STOP_WORDS
            and len(token) > 1
        }

    def _detect_intent(self, question: str) -> str:
        """
        Determine what kind of repository evidence the user wants.
        """

        tokens = self._tokens(question)

        if tokens & self.TESTING_TERMS:
            return "testing"

        if tokens & self.DOCUMENTATION_TERMS:
            return "documentation"
        
        if tokens & self.TECHNOLOGY_TERMS:
            return "technology"

        if tokens & self.CONFIGURATION_TERMS:
            return "configuration"

        if tokens & self.ARCHITECTURE_TERMS:
            return "architecture"

        if tokens & self.IMPLEMENTATION_TERMS:
            return "implementation"

        if tokens & self.USAGE_TERMS:
            return "usage"

        return "general"

    # ============================================================
    # KEYWORD SCORING
    # ============================================================
    @staticmethod
    def _candidate_path(
        evidence: dict[str, Any],
    ) -> str:
        """
        Safely extract the repository-relative path
        from a Chroma retrieval candidate.
        """

        metadata = evidence.get("metadata") or {}

        return str(
            metadata.get(
                "relative_path",
                "",
            )
        ).replace("\\", "/").lower()
    

    def _keyword_score(
        self,
        question: str,
        evidence: dict[str, Any],
    ) -> float:
        """
        Measure direct lexical overlap between the question
        and repository evidence.

        Path matches receive more weight than ordinary content
        matches because source locations are highly valuable
        for repository questions.
        """

        query_tokens = self._tokens(question)

        if not query_tokens:
            return 0.0

        path = self._candidate_path(evidence)

        content = str(
            evidence.get("document", "")
        ).lower()

        path_tokens = self._tokens(path)

        path_matches = sum(
            1
            for token in query_tokens
            if token in path_tokens
            or token in path
        )

        content_matches = sum(
            1
            for token in query_tokens
            if token in content
        )

        path_component = min(
            1.0,
            path_matches / max(
                1,
                min(3, len(query_tokens)),
            ),
        )

        content_component = min(
            1.0,
            content_matches / max(
                1,
                len(query_tokens),
            ),
        )

        return (
            0.65 * path_component
            + 0.35 * content_component
        )

    # ============================================================
    # FILE TYPE SCORING
    # ============================================================

    def _type_score(
        self,
        intent: str,
        evidence: dict[str, Any],
    ) -> float:
        """
        Prefer evidence types appropriate for the question.
        """

        path = self._candidate_path(evidence)

        chunk_type = str(
            evidence.get("chunk_type", "")
        ).lower()

        is_readme = (
            "readme" in path
            or path.endswith(".md")
        )

        is_history = (
            "history" in path
            or "changelog" in path
        )

        is_example = (
            path.startswith("examples/")
            or "/examples/" in path
        )

        is_test = (
            path.startswith("test/")
            or "/test/" in path
            or path.endswith(".test.js")
            or path.endswith(".spec.js")
        )

        code_extensions = (
            ".js",
            ".jsx",
            ".ts",
            ".tsx",
            ".py",
            ".java",
            ".c",
            ".cpp",
            ".cs",
            ".go",
            ".rs",
            ".php",
            ".rb",
        )

        is_code = (
            chunk_type in {
                "code",
                "source_code",
            }
            or path.endswith(code_extensions)
        )

        is_source = (
            path.startswith("lib/")
            or path.startswith("src/")
            or "/lib/" in path
            or "/src/" in path
        )

        if intent == "implementation":
            score = 0.0

            if is_code:
                score += 0.30

            if is_source:
                score += 0.30

            if is_test:
                score += 0.05

            if is_example:
                score -= 0.20

            if is_readme:
                score -= 0.35

            if is_history:
                score -= 0.35

            return max(-0.50, min(0.70, score))
        
        
        if intent == "configuration":
            score = 0.0

            if is_code:
                score += 0.30

            if is_source:
                score += 0.30

            if "config" in path:
                score += 0.25

            if "configuration" in path:
                score += 0.25

            if is_example:
                score -= 0.15

            if is_readme:
                score -= 0.20

            return max(-0.30, min(0.70, score))

        if intent == "usage":
            score = 0.0

            if is_example:
                score += 0.40

            if is_readme:
                score += 0.25

            if is_code:
                score += 0.15

            return max(-0.30, min(0.60, score))

        if intent == "testing":
            score = 0.0

            if is_test:
                score += 0.55

            if is_code:
                score += 0.10

            if is_readme:
                score -= 0.15

            return max(-0.30, min(0.70, score))

        if intent == "documentation":
            score = 0.0

            if is_readme:
                score += 0.50

            if is_history:
                score += 0.10

            return max(-0.30, min(0.60, score))

        if intent == "architecture":
            score = 0.0

            if is_source:
                score += 0.30

            if is_code:
                score += 0.20

            if is_readme:
                score += 0.10

            return max(-0.30, min(0.60, score))

        if intent == "general":
            score = 0.0

            if is_readme:
                if path in {
                    "readme",
                    "readme.md",
                    "readme.txt",
                    "readme.mdx",
                }:
                    score += 0.70
                else:
                    score += 0.20

            if is_source:
                score += 0.30

            if is_code:
                score += 0.15

            if chunk_type == "configuration":
                score += 0.05

            # Repository metadata is weak evidence for
            # general questions about repository purpose.
            metadata_files = {
                "license",
                ".gitignore",
                ".gitattributes",
                ".npmrc",
            }

            if path in metadata_files:
                score -= 0.40

            if (
                path.startswith(".github/")
                and (
                    "security" in path
                    or "contributing" in path
                )
            ):
                score -= 0.30

            return max(-0.50, min(0.70, score))

        return 0.15 if is_code else 0.0

    # ============================================================
    # INTENT SCORING
    # ============================================================

    def _intent_score(
        self,
        question: str,
        intent: str,
        evidence: dict[str, Any],
    ) -> float:
        """
        Score how strongly the retrieved chunk matches
        the user's question intent.
        """

        path = self._candidate_path(evidence)

        content = str(
            evidence.get("document", "")
        ).lower()

        if intent == "implementation":

            implementation_signals = (
                "middleware",
                "app.use",
                "router",
                "function ",
                "module.exports",
                "exports.",
                "require(",
                "class ",
                "next(",
            )

            matches = sum(
                1
                for signal in implementation_signals
                if signal in content
            )

            score = min(
                0.45,
                matches * 0.07,
            )

            if (
                path.startswith("lib/")
                or path.startswith("src/")
                or "/lib/" in path
                or "/src/" in path
            ):
                score += 0.20

            if (
                path.startswith("examples/")
                or "/examples/" in path
            ):
                score -= 0.10

            if (
                "readme" in path
                or path.endswith(".md")
            ):
                score -= 0.15

            return max(
                -0.30,
                min(0.65, score),
            )
            
        if intent == "configuration":

            configuration_signals = (
                "config",
                "configuration",
                "nextconfig",
                "experimental",
                "options",
                "settings",
            )

            matches = sum(
                1
                for signal in configuration_signals
                if signal in content
            )

            score = min(
                0.45,
                matches * 0.08,
            )

            if (
                "config" in path
                or "configuration" in path
            ):
                score += 0.20

            if (
                path.startswith("src/")
                or path.startswith("lib/")
                or "/src/" in path
                or "/lib/" in path
            ):
                score += 0.15

            if (
                "readme" in path
                or path.endswith(".md")
            ):
                score -= 0.10

            return max(
                -0.30,
                min(0.70, score),
            )

        if intent == "testing":

            if (
                path.startswith("test/")
                or "/test/" in path
                or path.endswith(".test.js")
                or path.endswith(".spec.js")
            ):
                return 0.55

            return 0.0

        if intent == "usage":

            if (
                path.startswith("examples/")
                or "/examples/" in path
            ):
                return 0.45

            return 0.0

        if intent == "documentation":

            if "readme" in path:
                return 0.50

            return 0.0
        
        if intent == "technology":

            normalized_path = path.lower()

            # Strong repository-level technology evidence.
            root_technology_files = (
                "package.json",
                "requirements.txt",
                "pyproject.toml",
                "cargo.toml",
                "go.mod",
                "pom.xml",
                "composer.json",
                "gemfile",
            )

            # Other useful project configuration files.
            project_config_files = (
                "tsconfig.json",
                "next.config.js",
                "next.config.mjs",
                "next.config.ts",
                "vite.config.js",
                "vite.config.ts",
                "webpack.config.js",
                "webpack.config.ts",
                "babel.config.js",
                "babel.config.json",
                "dockerfile",
            )

            # Package-manager lockfiles are useful, but should
            # not outrank the repository's root package manifest.
            lockfiles = (
                "package-lock.json",
                "pnpm-lock.yaml",
                "yarn.lock",
                "bun.lock",
                "bun.lockb",
                "poetry.lock",
                "cargo.lock",
            )

            # Root-level manifests are strongest.
            if normalized_path in root_technology_files:
                return 0.75

            # Root-level project configuration.
            if normalized_path in project_config_files:
                return 0.55

            # Root-level lockfiles.
            if normalized_path in lockfiles:
                return 0.45

            # A manifest/config file deeper in the repository
            # is still useful, but weaker than the root manifest.
            if (
                normalized_path.endswith(
                    root_technology_files
                )
            ):
                return 0.35

            if (
                normalized_path.endswith(
                    project_config_files
                )
            ):
                return 0.30

            if (
                normalized_path.endswith(
                    lockfiles
                )
            ):
                return 0.25

            # Technology-related documentation.
            if (
                "readme" in normalized_path
                or normalized_path.endswith(".md")
                or normalized_path.endswith(".mdx")
            ):
                technology_signals = (
                    "framework",
                    "library",
                    "libraries",
                    "typescript",
                    "javascript",
                    "react",
                    "next.js",
                    "nextjs",
                    "node.js",
                    "node",
                    "python",
                    "fastapi",
                    "vite",
                    "tailwind",
                    "database",
                    "sqlite",
                    "postgres",
                    "postgresql",
                    "mysql",
                    "webpack",
                    "babel",
                    "docker",
                    "sass",
                    "firebase",
                )

                matches = sum(
                    1
                    for signal in technology_signals
                    if signal in content
                )

                return min(
                    0.25,
                    matches * 0.05,
                )

            # Configuration chunks are useful for technology
            # questions, but weaker than explicit manifests.
            if evidence.get("chunk_type") == "configuration":
                return 0.20

            return 0.0

        if intent == "architecture":

            if (
                path.startswith("lib/")
                or path.startswith("src/")
            ):
                return 0.35

            return 0.0

        return 0.0

    # ============================================================
    # RERANKING
    # ============================================================

    def _rerank(
        self,
        question: str,
        candidates: list[dict[str, Any]],
    ) -> list[RetrievedEvidence]:

        intent = self._detect_intent(question)

        reranked: list[RetrievedEvidence] = []

        for candidate in candidates:

            distance = float(
                candidate.get(
                    "distance",
                    1.0,
                )
            )

            semantic_similarity = max(
                0.0,
                min(
                    1.0,
                    1.0 - distance,
                ),
            )

            keyword_score = (
                self._keyword_score(
                    question,
                    candidate,
                )
            )

            type_score = (
                self._type_score(
                    intent,
                    candidate,
                )
            )

            intent_score = (
                self._intent_score(
                    question,
                    intent,
                    candidate,
                )
            )

            final_score = (
                (semantic_similarity * 0.45)
                + (keyword_score * 0.15)
                + (type_score * 0.20)
                + (intent_score * 0.20)
            )

            metadata = candidate.get(
                "metadata",
                {},
            )

            reranked.append(
                RetrievedEvidence(
                    repository=str(
                        metadata.get(
                            "repository",
                            "",
                        )
                    ),
                    file_path=str(
                        metadata.get(
                            "file_path",
                            "",
                        )
                    ),
                    relative_path=str(
                        metadata.get(
                            "relative_path",
                            "",
                        )
                    ),
                    start_line=int(
                        metadata.get(
                            "start_line",
                            0,
                        )
                    ),
                    end_line=int(
                        metadata.get(
                            "end_line",
                            0,
                        )
                    ),
                    language=str(
                        metadata.get(
                            "language",
                            "Unknown",
                        )
                    ),
                    chunk_type=str(
                        metadata.get(
                            "chunk_type",
                            "unknown",
                        )
                    ),
                    content=str(
                        candidate.get(
                            "document",
                            "",
                        )
                    ),
                    distance=distance,
                    semantic_similarity=semantic_similarity,
                    keyword_score=keyword_score,
                    type_score=type_score,
                    intent_score=intent_score,
                    final_score=final_score,
                )
            )

        reranked.sort(
            key=lambda item: item.final_score,
            reverse=True,
        )

        return reranked

    # ============================================================
    # RETRIEVAL
    # ============================================================

    def retrieve(
        self,
        repository_key: str,
        question: str,
        top_k: int = 5,
        candidate_k: int = 15,
        min_score: float = 0.15,
    ) -> list[RetrievedEvidence]:

        if not question or not question.strip():
            raise ValueError(
                "Question cannot be empty."
            )

        if top_k < 1:
            raise ValueError(
                "top_k must be at least 1."
            )

        if candidate_k < top_k:
            candidate_k = top_k

        query_embedding = (
            self.embedding_service
            .embed_query(question)
        )

        intent = self._detect_intent(question)

        retrieval_candidate_k = candidate_k

        if intent == "technology":
            retrieval_candidate_k = max(
                candidate_k,
                100,
            )

        results = self.vector_store.query(
            repository_key=repository_key,
            query_embedding=query_embedding,
            top_k=retrieval_candidate_k,
        )

        documents = (
            results.get("documents") or [[]]
        )[0]

        metadatas = (
            results.get("metadatas") or [[]]
        )[0]

        distances = (
            results.get("distances") or [[]]
        )[0]

        candidates: list[dict[str, Any]] = []

        for index, document in enumerate(documents):

            metadata = (
                metadatas[index]
                if index < len(metadatas)
                else {}
            )

            distance = (
                float(distances[index])
                if index < len(distances)
                else 1.0
            )

            candidates.append(
                {
                    "document": document or "",
                    "metadata": metadata,
                    "distance": distance,
                }
            )

        reranked = self._rerank(
            question,
            candidates,
        )

        # Evidence threshold.
        #
        # The current scoring model produces final scores
        # around 0.15 - 0.20 for valid repository evidence.
        # A threshold of 0.30 was filtering out legitimate
        # technology/architecture evidence.
        filtered = [
            evidence
            for evidence in reranked
            if evidence.final_score >= min_score
        ]

        return filtered[:top_k]