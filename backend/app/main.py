import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from .rag import get_rag

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the embedding model and index the curated resume/project sources once.
    get_rag()
    yield


app = FastAPI(
    title="Chirag Agrawal Portfolio API",
    version="1.0.0",
    description="Resume- and project-grounded RAG assistant.",
    lifespan=lifespan,
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1200)


@app.get("/health")
def health():
    try:
        rag = get_rag()
        return {
            "status": "ok",
            "service": "portfolio-rag",
            "indexed_chunks": rag.collection.count(),
        }
    except Exception as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/chat")
def chat(request: ChatRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Question cannot be empty.")
    try:
        return get_rag().answer(question)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="The portfolio assistant could not complete the request. Please try again.",
        ) from exc
