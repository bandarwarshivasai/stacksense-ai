from dataclasses import dataclass

from app.services.rag.retrieval_service import RetrievedEvidence


@dataclass
class RAGContext:
    """
    Structured repository evidence prepared for grounded
    LLM answer generation.
    """

    repository: str
    question: str
    evidence: list[RetrievedEvidence]

    @property
    def count(self) -> int:
        return len(self.evidence)

    @property
    def has_evidence(self) -> bool:
        return bool(self.evidence)

    @property
    def strongest_score(self) -> float:
        if not self.evidence:
            return 0.0

        return max(
            item.final_score
            for item in self.evidence
        )

    def to_prompt(self) -> str:
        """
        Convert retrieved repository evidence into
        structured context for the LLM.
        """

        if not self.evidence:
            return (
                "NO REPOSITORY EVIDENCE WAS RETRIEVED.\n"
                "Do not invent repository-specific facts."
            )

        sections: list[str] = []

        for index, evidence in enumerate(
            self.evidence,
            start=1,
        ):
            section = (
                f"[EVIDENCE {index}]\n\n"
                f"Repository:\n"
                f"{evidence.repository}\n\n"
                f"File:\n"
                f"{evidence.relative_path}\n\n"
                f"Absolute File Path:\n"
                f"{evidence.file_path}\n\n"
                f"Lines:\n"
                f"{evidence.start_line}-{evidence.end_line}\n\n"
                f"Language:\n"
                f"{evidence.language}\n\n"
                f"Chunk Type:\n"
                f"{evidence.chunk_type}\n\n"
                f"Retrieval Scores:\n"
                f"- Semantic similarity: "
                f"{evidence.semantic_similarity:.4f}\n"
                f"- Keyword score: "
                f"{evidence.keyword_score:.4f}\n"
                f"- Type score: "
                f"{evidence.type_score:.4f}\n"
                f"- Intent score: "
                f"{evidence.intent_score:.4f}\n"
                f"- Final score: "
                f"{evidence.final_score:.4f}\n\n"
                f"Repository Content:\n"
                f"{evidence.content}"
            )

            sections.append(section)

        return "\n\n" + ("\n\n" + ("-" * 80) + "\n\n").join(
            sections
        )


class RAGContextBuilder:
    """
    Builds the grounded context used by StackSense AI.

    Retrieval and generation are intentionally separated.

    RetrievalService
          ↓
    RetrievedEvidence
          ↓
    RAGContextBuilder
          ↓
    RAGContext
          ↓
    Gemini
    """

    def build(
        self,
        repository: str,
        question: str,
        evidence: list[RetrievedEvidence],
    ) -> RAGContext:

        if not repository or not repository.strip():
            raise ValueError(
                "Repository cannot be empty."
            )

        if not question or not question.strip():
            raise ValueError(
                "Question cannot be empty."
            )

        return RAGContext(
            repository=repository,
            question=question,
            evidence=evidence,
        )