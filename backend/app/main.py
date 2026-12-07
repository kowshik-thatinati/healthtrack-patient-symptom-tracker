from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models
from app.routers import symptoms

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HealthTrack API",
    description="API for recording and retrieving patient symptom logs.",
    version="1.0.0"
)

# Allow the local React development server to communicate with FastAPI.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(symptoms.router)


@app.get("/")
def root():
    return {
        "message": "HealthTrack API is running",
        "status": "healthy"
    }


@app.get("/health")
def health_check():
    return {"status": "ok"}
