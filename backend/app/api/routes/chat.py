from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.rag.rag_service import RAGService


router = APIRouter(
    prefix="/chat",
    tags=["AI Chat"],
)


class ChatRequest(BaseModel):
    repo_path: str
    repository_key: str
    question: str


rag_service = None


@router.post("/")
def chat(request: ChatRequest):
    global rag_service

    if rag_service is None:
        rag_service = RAGService()
    
    try:
        result = rag_service.ask(
            repo_path=request.repo_path,
            repository_key=request.repository_key,
            question=request.question,
        )

        return {
            "success": True,
            **result,
        }

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e),
        )

    except Exception as e:
        import traceback

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="RAG chat failed.",
        )