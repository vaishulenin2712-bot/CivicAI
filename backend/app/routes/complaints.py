import uuid
from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..config import COMPLAINT_CATEGORIES
from ..dependencies import get_current_user, get_db, verify_admin
from ..models import Complaint, User
from ..schemas import ComplaintCreate, ComplaintOut, StatusUpdate
from ..services.gemini_service import GeminiError, categorize_complaint

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])


def generate_complaint_id() -> str:
    # Example: CIV-3F9A1B2C
    return "CIV-" + uuid.uuid4().hex[:8].upper()


@router.post("", response_model=ComplaintOut, status_code=201)
def create_complaint(
    data: ComplaintCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    title = data.title.strip()
    description = data.description.strip()
    location = data.location.strip()
    category = data.category.strip()
    contact = data.contact.strip() if data.contact else None

    if not title or not description or not location:
        raise HTTPException(status_code=400, detail="Title, description and location are required.")
    if category not in COMPLAINT_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail="Invalid category. Choose one of: " + ", ".join(COMPLAINT_CATEGORIES),
        )

    # If the user chose "Other", let Gemini try to find a better category.
    # If Gemini fails, the complaint is still saved with "Other".
    if category == "Other":
        try:
            category = categorize_complaint(title, description)
        except GeminiError:
            category = "Other"

    complaint = Complaint(
        complaint_id=generate_complaint_id(),
        firebase_uid=user.firebase_uid,
        title=title,
        description=description,
        category=category,
        location=location,
        contact=contact,
        status="Submitted",
    )
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    return complaint


# "/my" must be before "/{complaint_id}"
@router.get("/my", response_model=List[ComplaintOut])
def get_my_complaints(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return (
        db.query(Complaint)
        .filter(Complaint.firebase_uid == user.firebase_uid)
        .order_by(Complaint.created_at.desc())
        .all()
    )


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(
    complaint_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # Filtering by firebase_uid means a user can never open someone else's complaint
    complaint = (
        db.query(Complaint)
        .filter(Complaint.complaint_id == complaint_id, Complaint.firebase_uid == user.firebase_uid)
        .first()
    )
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return complaint


@router.put("/{complaint_id}/status", response_model=ComplaintOut)
def update_status(
    complaint_id: str,
    data: StatusUpdate,
    db: Session = Depends(get_db),
    _admin=Depends(verify_admin),
):
    complaint = db.query(Complaint).filter(Complaint.complaint_id == complaint_id).first()
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    complaint.status = data.status
    complaint.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(complaint)
    return complaint