from datetime import datetime, timezone
from uuid import UUID

from app.services.supabase_service import supabase


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _conversation_uuid(conversation_id: str) -> str:
    try:
        return str(UUID(conversation_id))
    except ValueError:
        return conversation_id


def _format_conversation(row: dict) -> dict:
    return {
        "id": row["id"],
        "repository_key": row["repository_key"],
        "repo_path": row["repo_path"],
        "title": row["title"],
        "pinned": bool(row["pinned"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def _format_message(row: dict) -> dict:
    return {
        "id": row["id"],
        "conversation_id": row["conversation_id"],
        "role": row["role"],
        "content": row["content"],
        "created_at": row["created_at"],
    }


def create_conversation(
    user_id: str,
    repo_path: str,
    repository_key: str,
    title: str = "New chat",
) -> dict:
    timestamp = _now()

    response = (
        supabase
        .table("conversations")
        .insert(
            {
                "user_id": user_id,
                "repository_key": repository_key,
                "repo_path": repo_path,
                "title": title,
                "pinned": False,
                "created_at": timestamp,
                "updated_at": timestamp,
            }
        )
        .execute()
    )

    if not response.data:
        raise RuntimeError("Failed to create conversation.")

    return _format_conversation(response.data[0])


def add_message(
    user_id: str,
    conversation_id: str,
    role: str,
    content: str,
) -> dict:
    conversation_id = _conversation_uuid(conversation_id)

    # Explicit ownership check because the backend uses the Supabase
    # secret key, which bypasses RLS.
    conversation_response = (
        supabase
        .table("conversations")
        .select("id")
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .maybe_single()
        .execute()
    )

    if not conversation_response.data:
        raise ValueError("Conversation not found.")

    timestamp = _now()

    response = (
        supabase
        .table("messages")
        .insert(
            {
                "conversation_id": conversation_id,
                "role": role,
                "content": content,
                "created_at": timestamp,
            }
        )
        .execute()
    )

    if not response.data:
        raise RuntimeError("Failed to save message.")

    supabase.table("conversations").update(
        {
            "updated_at": timestamp,
        }
    ).eq(
        "id",
        conversation_id,
    ).eq(
        "user_id",
        user_id,
    ).execute()

    return _format_message(response.data[0])


def get_conversations(user_id: str) -> list[dict]:
    response = (
        supabase
        .table("conversations")
        .select(
            "id,repository_key,repo_path,title,pinned,created_at,updated_at"
        )
        .eq("user_id", user_id)
        .order("pinned", desc=True)
        .order("updated_at", desc=True)
        .execute()
    )

    return [
        _format_conversation(row)
        for row in (response.data or [])
    ]


def get_conversation(
    user_id: str,
    conversation_id: str,
) -> dict | None:
    conversation_id = _conversation_uuid(conversation_id)

    conversation_response = (
        supabase
        .table("conversations")
        .select(
            "id,repository_key,repo_path,title,pinned,created_at,updated_at"
        )
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .maybe_single()
        .execute()
    )

    if not conversation_response.data:
        return None

    message_response = (
        supabase
        .table("messages")
        .select(
            "id,conversation_id,role,content,created_at"
        )
        .eq("conversation_id", conversation_id)
        .order("created_at")
        .execute()
    )

    conversation = _format_conversation(
        conversation_response.data
    )

    conversation["messages"] = [
        _format_message(row)
        for row in (message_response.data or [])
    ]

    return conversation


def set_title(
    user_id: str,
    conversation_id: str,
    title: str,
) -> dict | None:
    conversation_id = _conversation_uuid(conversation_id)
    timestamp = _now()

    response = (
        supabase
        .table("conversations")
        .update(
            {
                "title": title,
                "updated_at": timestamp,
            }
        )
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not response.data:
        return None

    return get_conversation(
        user_id,
        conversation_id,
    )


def set_pinned(
    user_id: str,
    conversation_id: str,
    pinned: bool,
) -> dict | None:
    conversation_id = _conversation_uuid(conversation_id)
    timestamp = _now()

    response = (
        supabase
        .table("conversations")
        .update(
            {
                "pinned": pinned,
                "updated_at": timestamp,
            }
        )
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not response.data:
        return None

    return get_conversation(
        user_id,
        conversation_id,
    )


def delete_conversation(
    user_id: str,
    conversation_id: str,
) -> bool:
    conversation_id = _conversation_uuid(conversation_id)

    response = (
        supabase
        .table("conversations")
        .delete()
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .execute()
    )

    return bool(response.data)


def clear_conversations(user_id: str) -> None:
    conversations_response = (
        supabase
        .table("conversations")
        .select("id")
        .eq("user_id", user_id)
        .execute()
    )

    conversation_ids = [
        row["id"]
        for row in (conversations_response.data or [])
    ]

    if not conversation_ids:
        return

    for conversation_id in conversation_ids:
        supabase.table("messages").delete().eq(
            "conversation_id",
            conversation_id,
        ).execute()

    supabase.table("conversations").delete().eq(
        "user_id",
        user_id,
    ).execute()