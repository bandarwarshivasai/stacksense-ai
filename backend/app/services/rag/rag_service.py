from app.services.rag.answer_generator import (
    GroundedAnswerGenerator,
)
from app.services.rag.context_builder import (
    RAGContextBuilder,
)
from app.services.rag.embedding_service import (
    EmbeddingService,
)
from app.services.rag.ingestion_service import (
    RAGIngestionService,
)
from app.services.rag.retrieval_service import (
    RetrievalService,
)


class RAGService:
    """
    Main orchestration service for StackSense AI RAG.

    Complete pipeline:

        Repository
            ↓
        Ingestion
            ↓
        Embeddings
            ↓
        ChromaDB
            ↓
        Retrieval
            ↓
        Context Building
            ↓
        Grounded Gemini Answer
    """

    DEFAULT_TOP_K = 5
    DEFAULT_CANDIDATE_K = 15

    def __init__(self):
        # Load the embedding model only once.
        embedding_service = EmbeddingService()

        self.ingestion_service = (
            RAGIngestionService(
                embedding_service=embedding_service
            )
        )

        self.retrieval_service = (
            RetrievalService(
                embedding_service=embedding_service
            )
        )

        self.context_builder = RAGContextBuilder()

        self.answer_generator = (
            GroundedAnswerGenerator()
        )

    def ensure_repository_indexed(
        self,
        repo_path: str,
        repository_key: str,
    ) -> dict:
        """
        Ensure that the repository has searchable RAG
        knowledge in ChromaDB.

        Existing indexed repositories are reused.
        """

        if not repo_path or not repo_path.strip():
            raise ValueError(
                "Repository path cannot be empty."
            )

        if not repository_key or not repository_key.strip():
            raise ValueError(
                "Repository key cannot be empty."
            )

        current_count = (
            self.ingestion_service.vector_store.count(
                repository_key
            )
        )

        if current_count > 0:
            return {
                "repository": repository_key,
                "indexed": True,
                "chunks": current_count,
                "action": "reused",
            }

        result = (
            self.ingestion_service.index_repository(
                repo_path,
                repository_key,
            )
        )

        return {
            "repository": repository_key,
            "indexed": result.get("stored", 0) > 0,
            "chunks": result.get("stored", 0),
            "action": "indexed",
        }

    def ask(
        self,
        repo_path: str,
        repository_key: str,
        question: str,
        top_k: int | None = None,
        candidate_k: int | None = None,
    ) -> dict:
        """
        Execute the complete RAG question-answering pipeline.
        """

        if not question or not question.strip():
            raise ValueError(
                "Question cannot be empty."
            )

        top_k = (
            top_k
            if top_k is not None
            else self.DEFAULT_TOP_K
        )

        candidate_k = (
            candidate_k
            if candidate_k is not None
            else self.DEFAULT_CANDIDATE_K
        )

        # --------------------------------------------------------
        # 1. Ensure repository knowledge exists
        # --------------------------------------------------------

        indexing = (
            self.ensure_repository_indexed(
                repo_path,
                repository_key,
            )
        )

        # --------------------------------------------------------
        # 2. Retrieve relevant repository evidence
        # --------------------------------------------------------

        evidence = (
            self.retrieval_service.retrieve(
                repository_key,
                question,
                top_k=top_k,
                candidate_k=candidate_k,
            )
        )

        # --------------------------------------------------------
        # 3. Build grounded context
        # --------------------------------------------------------

        context = (
            self.context_builder.build(
                repository_key,
                question,
                evidence,
            )
        )

        # --------------------------------------------------------
        # 4. Generate grounded answer
        # --------------------------------------------------------

        answer = (
            self.answer_generator.generate(
                context
            )
        )

        # --------------------------------------------------------
        # 5. Return answer + evidence metadata
        # --------------------------------------------------------

        return {
            "answer": answer,
            "repository": repository_key,
            "question": question,
            "indexed": indexing,
            "evidence_count": context.count,
            "strongest_score": context.strongest_score,
            "evidence": [
                {
                    "file_path": item.file_path,
                    "relative_path": item.relative_path,
                    "start_line": item.start_line,
                    "end_line": item.end_line,
                    "language": item.language,
                    "chunk_type": item.chunk_type,
                    "semantic_similarity": (
                        item.semantic_similarity
                    ),
                    "keyword_score": (
                        item.keyword_score
                    ),
                    "type_score": item.type_score,
                    "intent_score": item.intent_score,
                    "final_score": item.final_score,
                }
                for item in evidence
            ],
        }