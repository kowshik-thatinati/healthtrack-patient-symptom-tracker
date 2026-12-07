from datetime import datetime, time, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import SymptomLog
from app.schemas import DailyAverage, SymptomCreate, SymptomResponse

router = APIRouter(
    prefix="/api/symptoms",
    tags=["Symptoms"]
)


@router.post(
    "",
    response_model=SymptomResponse,
    status_code=status.HTTP_201_CREATED
)
def create_symptom(
    symptom: SymptomCreate,
    db: Session = Depends(get_db)
):
    timestamp = symptom.timestamp or datetime.now(timezone.utc)

    db_symptom = SymptomLog(
        patient_id=symptom.patient_id,
        symptom_description=symptom.symptom_description,
        severity=symptom.severity,
        timestamp=timestamp
    )

    db.add(db_symptom)
    db.commit()
    db.refresh(db_symptom)

    return db_symptom


@router.get(
    "/{patient_id}",
    response_model=list[SymptomResponse]
)
def get_patient_symptoms(
    patient_id: str,
    db: Session = Depends(get_db)
):
    patient_id = patient_id.strip()

    if not patient_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Patient ID cannot be empty."
        )

    symptoms = (
        db.query(SymptomLog)
        .filter(SymptomLog.patient_id == patient_id)
        .order_by(SymptomLog.timestamp.asc())
        .all()
    )

    return symptoms


@router.get(
    "/{patient_id}/analytics",
    response_model=list[DailyAverage]
)
def get_patient_analytics(
    patient_id: str,
    db: Session = Depends(get_db)
):
    patient_id = patient_id.strip()

    if not patient_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Patient ID cannot be empty."
        )

    # Include today and the previous 29 days.
    now = datetime.now(timezone.utc)
    today = now.date()
    start_date = today - timedelta(days=29)

    # SQLite stores timestamps without timezone information.
    # We use naive UTC values for this database comparison.
    start_timestamp = datetime.combine(start_date, time.min)
    end_timestamp = now.replace(tzinfo=None)

    symptoms = (
        db.query(SymptomLog)
        .filter(
            SymptomLog.patient_id == patient_id,
            SymptomLog.timestamp >= start_timestamp,
            SymptomLog.timestamp <= end_timestamp
        )
        .order_by(SymptomLog.timestamp.asc())
        .all()
    )

    daily_totals = {}

    for symptom in symptoms:
        symptom_date = symptom.timestamp.date()

        if symptom_date not in daily_totals:
            daily_totals[symptom_date] = {
                "total": 0,
                "count": 0
            }

        daily_totals[symptom_date]["total"] += symptom.severity
        daily_totals[symptom_date]["count"] += 1

    averages = []

    for symptom_date, values in sorted(daily_totals.items()):
        average = values["total"] / values["count"]

        averages.append(
            DailyAverage(
                date=symptom_date.isoformat(),
                average_severity=round(average, 2)
            )
        )

    return averages