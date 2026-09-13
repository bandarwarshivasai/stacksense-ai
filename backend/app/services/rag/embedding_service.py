

from app.services.rag.config import (
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSION,
)


class EmbeddingService:
    """
    Local embedding service for StackSense AI RAG.

    Repository chunks and user questions are converted into
    vectors locally. ChromaDB stores the repository vectors
    and performs semantic similarity search.

    Gemini is NOT used for embeddings.
    Gemini is reserved for final grounded answer generation.
    """

    def __init__(self):
        from sentence_transformers import SentenceTransformer
        print(
            f"Loading embedding model: {EMBEDDING_MODEL}"
        )

        self.model = SentenceTransformer(
            EMBEDDING_MODEL
        )

        dimension = self.model.get_embedding_dimension()

        if dimension != EMBEDDING_DIMENSION:
            raise RuntimeError(
                "Embedding dimension mismatch. "
                f"Model returned {dimension}, "
                f"but configuration expects "
                f"{EMBEDDING_DIMENSION}."
            )

        print(
            f"Embedding model loaded. "
            f"Dimension: {dimension}"
        )

    # ============================================================
    # DOCUMENT EMBEDDINGS
    # ============================================================

    def embed_documents(
        self,
        texts: list[str],
    ) -> list[list[float]]:
        """
        Generate embeddings for repository chunks.
        """

        if not texts:
            return []

        cleaned_texts = []

        for index, text in enumerate(texts):
            if not text or not text.strip():
                raise ValueError(
                    f"Document at index {index} is empty."
                )

            cleaned_texts.append(text)

        embeddings = self.model.encode(
            cleaned_texts,
            batch_size=32,
            show_progress_bar=False,
            normalize_embeddings=True,
            convert_to_numpy=True,
        )

        return embeddings.tolist()

    # ============================================================
    # QUERY EMBEDDING
    # ============================================================

    def embed_query(
        self,
        question: str,
    ) -> list[float]:
        """
        Generate an embedding for a user's question.

        The same embedding model is used for documents and
        queries so that both vectors exist in the same semantic
        vector space.
        """

        if not question or not question.strip():
            raise ValueError(
                "Question cannot be empty."
            )

        embedding = self.model.encode(
            question,
            normalize_embeddings=True,
            convert_to_numpy=True,
        )

        return embedding.tolist()