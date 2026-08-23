import hashlib
import re
from pathlib import Path
from typing import Any

import chromadb

from app.services.rag.config import CHROMA_PATH
from app.services.rag.models import RepositoryChunk


class VectorStore:
    """
    Persistent ChromaDB wrapper for StackSense RAG.

    Each repository receives its own collection so that
    retrieval from one repository can never accidentally
    mix with another repository.
    """

    def __init__(self):
        Path(CHROMA_PATH).mkdir(
            parents=True,
            exist_ok=True,
        )

        self.client = chromadb.PersistentClient(
            path=str(CHROMA_PATH)
        )

    @staticmethod
    def collection_name(
        repository_key: str,
    ) -> str:
        """
        Create a deterministic, Chroma-safe collection name.
        """

        normalized = repository_key.strip().lower()

        digest = hashlib.sha256(
            normalized.encode("utf-8")
        ).hexdigest()[:16]

        safe_name = re.sub(
            r"[^a-z0-9_-]",
            "-",
            normalized,
        )

        safe_name = safe_name[:40].strip("-_")

        if not safe_name:
            safe_name = "repository"

        return f"repo_{safe_name}_{digest}"

    def get_or_create_collection(
        self,
        repository_key: str,
    ):
        name = self.collection_name(
            repository_key
        )

        return self.client.get_or_create_collection(
            name=name,
            metadata={
                "repository_key": repository_key,
                "hnsw:space": "cosine",
            },
        )

    def add_chunks(
        self,
        repository_key: str,
        chunks: list[RepositoryChunk],
        embeddings: list[list[float]],
    ) -> int:

        if not chunks:
            return 0

        if len(chunks) != len(embeddings):
            raise ValueError(
                "Chunks and embeddings must have the same length."
            )

        collection = self.get_or_create_collection(
            repository_key
        )

        ids = []
        documents = []
        metadatas = []

        for index, chunk in enumerate(chunks):

            raw_id = (
                f"{repository_key}|"
                f"{chunk.relative_path}|"
                f"{chunk.start_line}|"
                f"{chunk.end_line}|"
                f"{index}"
            )

            chunk_id = hashlib.sha256(
                raw_id.encode("utf-8")
            ).hexdigest()

            ids.append(chunk_id)

            documents.append(
                chunk.content
            )

            metadata = chunk.to_metadata()

            # Chroma metadata values must be primitive.
            metadata = {
                key: value
                for key, value in metadata.items()
                if isinstance(
                    value,
                    (str, int, float, bool),
                )
            }

            metadatas.append(metadata)

        collection.upsert(
            ids=ids,
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas,
        )

        return len(ids)

    def count(
        self,
        repository_key: str,
    ) -> int:
        collection = self.get_or_create_collection(
            repository_key
        )

        return collection.count()

    def query(
        self,
        repository_key: str,
        query_embedding: list[float],
        top_k: int = 5,
        where: dict[str, Any] | None = None,
    ):
        collection = self.get_or_create_collection(
            repository_key
        )

        kwargs = {
            "query_embeddings": [query_embedding],
            "n_results": top_k,
            "include": [
                "documents",
                "metadatas",
                "distances",
            ],
        }

        if where:
            kwargs["where"] = where

        return collection.query(**kwargs)

    def delete_repository(
        self,
        repository_key: str,
    ) -> None:
        name = self.collection_name(
            repository_key
        )

        try:
            self.client.delete_collection(
                name=name
            )
        except Exception:
            pass