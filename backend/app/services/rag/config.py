from pathlib import Path


RAG_DATA_DIR = (
    Path(__file__).resolve().parents[3] / "data" / "vector_store"
)

CHROMA_PATH = RAG_DATA_DIR / "chroma"

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# 384-dimensional embeddings produced by all-MiniLM-L6-v2.
EMBEDDING_DIMENSION = 384

# Number of repository chunks processed per local embedding batch.
EMBEDDING_BATCH_SIZE = 32


EXCLUDED_DIRECTORIES = {
    # Version control / dependencies
    ".git",
    "node_modules",

    # Generated / build output
    "dist",
    "build",
    "coverage",
    "compiled",
    ".next",
    ".nuxt",
    ".turbo",
    ".cache",

    # External / generated dependencies
    "vendor",
    "__pycache__",

    # Large test / benchmark trees
    "test",
    "tests",
    "__tests__",
    "examples",
    "bench",
    "evals",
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