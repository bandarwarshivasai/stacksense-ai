from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
def health():
    return {
        "status": "healthy"
    }

@router.get("/")
def home():
    return {
        "message": "Welcome to StackSense AI Backend 🚀"
    }