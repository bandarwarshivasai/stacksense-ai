from app.services.rag.config import (
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSION,
)


class EmbeddingService:
    """
    Local embedding service for StackSense AI RAG.

    Uses ChromaDB's ONNX implementation of
    all-MiniLM-L6-v2 instead of SentenceTransformers/PyTorch.

    This keeps the same 384-dimensional embedding model
    while using a much lighter runtime for deployment.
    """

    def __init__(self):
        from chromadb.utils.embedding_functions import (
            ONNXMiniLM_L6_V2,
        )

        print(
            f"Loading embedding model: {EMBEDDING_MODEL}"
        )

        self.model = ONNXMiniLM_L6_V2()

        # Verify the expected embedding dimension.
        test_embedding = self.model(["StackSense AI"])

        dimension = len(test_embedding[0])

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

        embeddings = self.model(
            cleaned_texts
        )

        return [
            [float(value) for value in embedding]
            for embedding in embeddings
        ]

    # ============================================================
    # QUERY EMBEDDING
    # ============================================================

    def embed_query(
        self,
        question: str,
    ) -> list[float]:
        """
        Generate an embedding for a user's question.

        Uses the same all-MiniLM-L6-v2 model as
        repository document embeddings.
        """

        if not question or not question.strip():
            raise ValueError(
                "Question cannot be empty."
            )

        embedding = self.model(
            [question]
        )[0]

        return [float(value) for value in embedding]