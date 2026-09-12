from dotenv import load_dotenv
import os

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.health import router as health_router
from app.api.routes.analyze import router as analyze_router
from app.api.routes.chat import router as chat_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.documentation import router as documentation_router
from app.api.routes.conversations import router as conversations_router
from app.api.routes.profile import router as profile_router
from app.api.routes.settings import router as settings_router


app = FastAPI(
    title="StackSense AI API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
         os.getenv("FRONTEND_URL", "http://localhost:8080"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(health_router)
app.include_router(analyze_router)
app.include_router(chat_router)
app.include_router(dashboard_router)
app.include_router(documentation_router)
app.include_router(conversations_router)
app.include_router(profile_router)
app.include_router(settings_router)