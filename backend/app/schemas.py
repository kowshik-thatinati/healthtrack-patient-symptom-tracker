from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, field_validator


class SymptomCreate(BaseModel):
    patient_id: str = Field(min_length=1, max_length=100)
    symptom_description: str = Field(min_length=1, max_length=500)
    severity: int = Field(ge=1, le=10)
    timestamp: datetime | None = None

    @field_validator("patient_id", "symptom_description")
    @classmethod
    def validate_non_empty(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @field_validator("timestamp")
    @classmethod
    def validate_timestamp(cls, value: datetime | None) -> datetime | None:
        if value is None:
            return None
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)


class SymptomResponse(BaseModel):
    id: int
    patient_id: str
    symptom_description: str
    severity: int
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


class DailyAverage(BaseModel):
    date: str
    average_severity: float