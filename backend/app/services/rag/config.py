from pathlib import Path


RAG_DATA_DIR = (
    Path(__file__).resolve().parents[3] / "data" / "vector_store"
)

CHROMA_PATH = RAG_DATA_DIR / "chroma"

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# 768 is a good balance between retrieval quality and local
# vector-store size for this final-year project.
EMBEDDING_DIMENSION = 384

# Number of repository chunks processed per local embedding batch.
EMBEDDING_BATCH_SIZE = 32


EXCLUDED_DIRECTORIES = {
    ".git",
    "node_modules",
    "dist",
    "build",
    "coverage",
    ".next",
    ".nuxt",
    ".turbo",
    ".cache",
    "vendor",
    "__pycache__",
}


EXCLUDED_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".ico",
    ".bmp",
    ".svg",
    ".pdf",
    ".zip",
    ".gz",
    ".tar",
    ".rar",
    ".7z",
    ".exe",
    ".dll",
    ".so",
    ".dylib",
    ".pyc",
    ".pyo",
    ".class",
    ".jar",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
    ".mp3",
    ".mp4",
    ".mov",
    ".avi",
    ".mkv",
}


MAX_FILE_SIZE_BYTES = 1_000_000

CHUNK_LINES = 80
CHUNK_OVERLAP_LINES = 15