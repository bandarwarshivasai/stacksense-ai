from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.conversation_store import (
    create_conversation,
    get_conversations,
    get_conversation,
    set_title,
    set_pinned,
    delete_conversation,
    add_message,
)


router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"],
)


class ConversationCreateRequest(BaseModel):
    repo_path: str
    repository_key: str
    title: str = "New chat"


class PinRequest(BaseModel):
    pinned: bool
    
class TitleRequest(BaseModel):
    title: str
    
class MessageCreateRequest(BaseModel):
    role: str
    content: str


@router.get("/")
def list_conversations():
    return {
        "success": True,
        "conversations": get_conversations(),
    }


@router.post("/")
def create_new_conversation(
    request: ConversationCreateRequest,
):
    conversation = create_conversation(
        repo_path=request.repo_path,
        repository_key=request.repository_key,
        title=request.title,
    )

    return {
        "success": True,
        "conversation": conversation,
    }
    
    
@router.post("/{conversation_id}/messages")
def add_conversation_message(
    conversation_id: str,
    request: MessageCreateRequest,
):
    conversation = get_conversation(
        conversation_id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    if request.role not in {"user", "assistant"}:
        raise HTTPException(
            status_code=400,
            detail="Invalid message role.",
        )

    message = add_message(
        conversation_id=conversation_id,
        role=request.role,
        content=request.content,
    )

    return {
        "success": True,
        "message": message,
    }


@router.get("/{conversation_id}")
def get_single_conversation(
    conversation_id: str,
):
    conversation = get_conversation(
        conversation_id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    return {
        "success": True,
        "conversation": conversation,
    }
    
@router.patch("/{conversation_id}/title")
def update_conversation_title(
    conversation_id: str,
    request: TitleRequest,
):
    title = request.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Conversation title cannot be empty.",
        )

    conversation = set_title(
        conversation_id=conversation_id,
        title=title,
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    return {
        "success": True,
        "conversation": conversation,
    }


@router.patch("/{conversation_id}/pin")
def pin_conversation(
    conversation_id: str,
    request: PinRequest,
):
    conversation = set_pinned(
        conversation_id=conversation_id,
        pinned=request.pinned,
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    return {
        "success": True,
        "conversation": conversation,
    }


@router.delete("/{conversation_id}")
def remove_conversation(
    conversation_id: str,
):
    deleted = delete_conversation(
        conversation_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    return {
        "success": True,
        "deleted": True,
    }