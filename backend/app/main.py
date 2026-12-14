from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.database import DB_SCHEMA, SessionLocal, init_db
from app.models import Subscriber, Tract  # noqa: F401 - register models on Base.metadata
from app.routers import subscribers, tracts
from app.seed import seed_if_empty

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(title="GideonWrites API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

upload_path = Path(settings.upload_dir)
upload_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(upload_path)), name="uploads")

app.include_router(tracts.router)
app.include_router(subscribers.router)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "gideonwrites",
        "database": "postgresql" if settings.is_postgres else "sqlite",
        "schema": DB_SCHEMA or "default",
    }
