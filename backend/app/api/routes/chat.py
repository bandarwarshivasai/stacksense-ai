from fastapi import APIRouter
from pydantic import BaseModel

from app.services.chat_service import ask_repository

router = APIRouter(
    prefix="/chat",
    tags=["AI Chat"]
)


class ChatRequest(BaseModel):
    repo_path: str
    question: str


@router.post("/")
def chat(request: ChatRequest):

    answer = ask_repository(
        request.repo_path,
        request.question
    )

    return {
        "answer": answer
    }