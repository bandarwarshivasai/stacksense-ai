import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4


# backend/data/chat_history.db
DATABASE_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "chat_history.db"
)


def _get_connection() -> sqlite3.Connection:
    DATABASE_PATH.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    connection = sqlite3.connect(
        DATABASE_PATH
    )

    connection.row_factory = sqlite3.Row

    return connection


def _now() -> str:
    return datetime.now(
        timezone.utc
    ).isoformat()


def initialize_database() -> None:
    connection = _get_connection()

    try:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                repository_key TEXT NOT NULL,
                repo_path TEXT NOT NULL,
                title TEXT NOT NULL,
                pinned INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (
                    conversation_id
                )
                REFERENCES conversations(id)
                ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS
            idx_conversations_updated
            ON conversations(updated_at);

            CREATE INDEX IF NOT EXISTS
            idx_messages_conversation
            ON messages(conversation_id);
            """
        )

        connection.commit()

    finally:
        connection.close()


def create_conversation(
    repo_path: str,
    repository_key: str,
    title: str = "New chat",
) -> dict:
    conversation_id = str(uuid4())
    timestamp = _now()

    connection = _get_connection()

    try:
        connection.execute(
            """
            INSERT INTO conversations (
                id,
                repository_key,
                repo_path,
                title,
                pinned,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?, 0, ?, ?)
            """,
            (
                conversation_id,
                repository_key,
                repo_path,
                title,
                timestamp,
                timestamp,
            ),
        )

        connection.commit()

    finally:
        connection.close()

    return {
        "id": conversation_id,
        "repository_key": repository_key,
        "repo_path": repo_path,
        "title": title,
        "pinned": False,
        "created_at": timestamp,
        "updated_at": timestamp,
    }


def add_message(
    conversation_id: str,
    role: str,
    content: str,
) -> dict:
    message_id = str(uuid4())
    timestamp = _now()

    connection = _get_connection()

    try:
        cursor = connection.execute(
            """
            INSERT INTO messages (
                id,
                conversation_id,
                role,
                content,
                created_at
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                message_id,
                conversation_id,
                role,
                content,
                timestamp,
            ),
        )

        connection.execute(
            """
            UPDATE conversations
            SET updated_at = ?
            WHERE id = ?
            """,
            (
                timestamp,
                conversation_id,
            ),
        )

        connection.commit()

    finally:
        connection.close()

    return {
        "id": message_id,
        "conversation_id": conversation_id,
        "role": role,
        "content": content,
        "created_at": timestamp,
    }


def get_conversations() -> list[dict]:
    connection = _get_connection()

    try:
        rows = connection.execute(
            """
            SELECT
                id,
                repository_key,
                repo_path,
                title,
                pinned,
                created_at,
                updated_at
            FROM conversations
            ORDER BY
                pinned DESC,
                updated_at DESC
            """
        ).fetchall()

    finally:
        connection.close()

    return [
        {
            "id": row["id"],
            "repository_key": row["repository_key"],
            "repo_path": row["repo_path"],
            "title": row["title"],
            "pinned": bool(row["pinned"]),
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }
        for row in rows
    ]


def get_conversation(
    conversation_id: str,
) -> dict | None:
    connection = _get_connection()

    try:
        conversation = connection.execute(
            """
            SELECT
                id,
                repository_key,
                repo_path,
                title,
                pinned,
                created_at,
                updated_at
            FROM conversations
            WHERE id = ?
            """,
            (conversation_id,),
        ).fetchone()

        if conversation is None:
            return None

        messages = connection.execute(
            """
            SELECT
                id,
                conversation_id,
                role,
                content,
                created_at
            FROM messages
            WHERE conversation_id = ?
            ORDER BY created_at ASC
            """,
            (conversation_id,),
        ).fetchall()

    finally:
        connection.close()

    return {
        "id": conversation["id"],
        "repository_key": conversation["repository_key"],
        "repo_path": conversation["repo_path"],
        "title": conversation["title"],
        "pinned": bool(conversation["pinned"]),
        "created_at": conversation["created_at"],
        "updated_at": conversation["updated_at"],
        "messages": [
            {
                "id": message["id"],
                "conversation_id": message["conversation_id"],
                "role": message["role"],
                "content": message["content"],
                "created_at": message["created_at"],
            }
            for message in messages
        ],
    }
    
def set_title(
    conversation_id: str,
    title: str,
) -> dict | None:
    connection = _get_connection()

    try:
        cursor = connection.execute(
            """
            UPDATE conversations
            SET
                title = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                title,
                _now(),
                conversation_id,
            ),
        )

        connection.commit()

        if cursor.rowcount == 0:
            return None

    finally:
        connection.close()

    return get_conversation(conversation_id)


def set_pinned(
    conversation_id: str,
    pinned: bool,
) -> dict | None:
    connection = _get_connection()

    try:
        cursor = connection.execute(
            """
            UPDATE conversations
            SET
                pinned = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                1 if pinned else 0,
                _now(),
                conversation_id,
            ),
        )

        connection.commit()

        if cursor.rowcount == 0:
            return None

    finally:
        connection.close()

    return get_conversation(conversation_id)


def delete_conversation(
    conversation_id: str,
) -> bool:
    connection = _get_connection()

    try:
        cursor = connection.execute(
            """
            DELETE FROM conversations
            WHERE id = ?
            """,
            (conversation_id,),
        )

        connection.commit()

        return cursor.rowcount > 0

    finally:
        connection.close()
        
def clear_conversations() -> None:
    connection = _get_connection()

    try:
        connection.execute(
            "DELETE FROM messages"
        )

        connection.execute(
            "DELETE FROM conversations"
        )

        connection.commit()

    finally:
        connection.close()