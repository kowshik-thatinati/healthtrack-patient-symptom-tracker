from fastapi import FastAPI

from app.database import Base, engine
from app import models
from app.routers import symptoms

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HealthTrack API",
    description="API for recording and retrieving patient symptom logs.",
    version="1.0.0"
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