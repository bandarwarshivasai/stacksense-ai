from app.services.rag.chunker import (
    chunk_repository,
)
from app.services.rag.config import (
    EMBEDDING_BATCH_SIZE,
)
from app.services.rag.embedding_service import (
    EmbeddingService,
)
from app.services.rag.models import (
    RepositoryChunk,
)
from app.services.rag.vector_store import (
    VectorStore,
)


class RAGIngestionService:
    """
    Converts a repository into searchable vector knowledge.

    Repository
        ↓
    Chunks
        ↓
    Gemini Embeddings
        ↓
    ChromaDB
    """

    def __init__(
        self,
        embedding_service: EmbeddingService | None = None,
    ):
        self.embedding_service = (
            embedding_service
            if embedding_service is not None
            else EmbeddingService()
        )

        self.vector_store = (
            VectorStore()
        )

    @staticmethod
    def _embedding_text(
        chunk: RepositoryChunk,
    ) -> str:
        """
        Add useful metadata to the text being embedded.
        This improves retrieval because the model sees
        file/path/type information together with the code.
        """

        return (
            f"Repository: {chunk.repository}\n"
            f"File: {chunk.relative_path}\n"
            f"Language: {chunk.language}\n"
            f"Type: {chunk.chunk_type}\n"
            f"Lines: {chunk.start_line}-{chunk.end_line}\n\n"
            f"{chunk.content}"
        )

    def index_repository(
        self,
        repo_path: str,
        repository_key: str | None = None,
    ) -> dict:

        if repository_key is None:
            repository_key = repo_path

        print(
            f"RAG indexing repository: {repo_path}"
        )

        chunks = chunk_repository(
            repo_path
        )

        print(
            f"RAG chunks created: {len(chunks)}"
        )

        if not chunks:
            return {
                "repository": repository_key,
                "chunks": 0,
                "indexed": 0,
            }

        total_indexed = 0

        for start in range(
            0,
            len(chunks),
            EMBEDDING_BATCH_SIZE,
        ):
            batch = chunks[
                start:
                start + EMBEDDING_BATCH_SIZE
            ]

            texts = [
                self._embedding_text(chunk)
                for chunk in batch
            ]

            print(
                f"Embedding chunks "
                f"{start + 1}-"
                f"{start + len(batch)} "
                f"of {len(chunks)}"
            )

            embeddings = (
                self.embedding_service
                .embed_documents(texts)
            )

            indexed = (
                self.vector_store.add_chunks(
                    repository_key,
                    batch,
                    embeddings,
                )
            )

            total_indexed += indexed

        final_count = (
            self.vector_store.count(
                repository_key
            )
        )

        return {
            "repository": repository_key,
            "chunks": len(chunks),
            "indexed": total_indexed,
            "stored": final_count,
        }