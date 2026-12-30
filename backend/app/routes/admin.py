import json
from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import ARRAY, JSON, func
from sqlalchemy.exc import DataError, IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.admin_auth import require_admin
from app.database import SessionLocal
from app.dependencies import get_db
from app.models import Complaint, Scheme

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"],
    dependencies=[Depends(require_admin)],
)

STATUSES = ["Submitted", "In Progress", "Resolved", "Rejected"]
CONTACT_FIELDS = ("contact_info", "contact", "contact_number", "phone")


# ---------------------------------------------------------------- helpers
def complaint_to_dict(c) -> dict:
    """Turn a Complaint row into a plain dictionary for JSON."""
    contact = None
    for field in CONTACT_FIELDS:  # works whichever contact column your model has
        value = getattr(c, field, None)
        if value:
            contact = value
            break
    return {
        "id": c.id,
        "complaint_id": c.complaint_id,
        "title": c.title,
        "description": c.description,
        "category": c.category,
        "location": c.location,
        "contact_info": contact,
        "status": c.status,
        "created_at": c.created_at.isoformat() if c.created_at else None,
        "updated_at": c.updated_at.isoformat() if c.updated_at else None,
    }


def detect_separator(texts: List[str]) -> str:
    """Look at documents already saved so new schemes use the SAME format."""
    if any(t.strip().startswith("[") for t in texts):
        return "json"
    if any("\n" in t for t in texts):
        return "\n"
    if any("," in t for t in texts):
        return ","
    return "\n"


def docs_to_lines(value, sep: str) -> List[str]:
    """Database value -> list of document names."""
    if value is None:
        return []
    if isinstance(value, (list, tuple)):
        return [str(x).strip() for x in value if str(x).strip()]
    if sep == "json":
        try:
            loaded = json.loads(value)
            return [str(x).strip() for x in loaded if str(x).strip()]
        except (ValueError, TypeError):
            pass
    parts = value.split(",") if sep == "," else value.splitlines()
    return [p.strip() for p in parts if p.strip()]


def lines_to_db(lines: List[str], sep: str, structured: bool):
    """List of document names -> the format your required_documents column uses."""
    if structured:  # column is ARRAY or JSON
        return lines
    if sep == "json":
        return json.dumps(lines)
    if sep == ",":
        return ", ".join(lines)
    return "\n".join(lines)


def docs_format(db: Session):
    """Returns (separator, column_is_structured)."""
    column = Scheme.__table__.c.required_documents
    structured = isinstance(column.type, (ARRAY, JSON))
    rows = db.query(Scheme.required_documents).filter(Scheme.required_documents.isnot(None)).limit(50).all()
    texts = [row[0] for row in rows if isinstance(row[0], str)]
    return detect_separator(texts), structured


def scheme_to_dict(s, sep: str) -> dict:
    return {
        "id": s.id,
        "name": s.name,
        "description": s.description,
        "category": s.category,
        "eligibility": s.eligibility,
        "benefits": s.benefits,
        # the admin form shows one document per line
        "required_documents": "\n".join(docs_to_lines(s.required_documents, sep)),
        "application_information": s.application_information or "",
    }


def find_complaint(db: Session, key: str):
    complaint = db.query(Complaint).filter(Complaint.complaint_id == key).first()
    if complaint is None and key.isdigit():
        complaint = db.get(Complaint, int(key))
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


def name_taken(db: Session, name: str, exclude_id: Optional[int] = None) -> bool:
    query = db.query(Scheme).filter(func.lower(Scheme.name) == name.lower())
    if exclude_id is not None:
        query = query.filter(Scheme.id != exclude_id)
    return query.first() is not None


# ---------------------------------------------------------------- input models
class StatusUpdate(BaseModel):
    status: Literal["Submitted", "In Progress", "Resolved", "Rejected"]


class SchemeIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=10)
    category: str = Field(min_length=2, max_length=100)
    eligibility: str = Field(min_length=3)
    benefits: str = Field(min_length=3)
    required_documents: str = Field(min_length=2)  # one document per line
    application_information: str = ""


# ---------------------------------------------------------------- routes
@router.get("/me")
def admin_me(admin: dict = Depends(require_admin)):
    """The frontend calls this after login to confirm the user is an admin."""
    return {"is_admin": True, "email": admin["email"]}


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    """Dashboard counts, straight from the complaints table."""
    rows = db.query(Complaint.status, func.count()).group_by(Complaint.status).all()
    counts = {status: count for status, count in rows}
    return {
        "total": sum(counts.values()),
        "submitted": counts.get("Submitted", 0),
        "in_progress": counts.get("In Progress", 0),
        "resolved": counts.get("Resolved", 0),
        "rejected": counts.get("Rejected", 0),
    }


@router.get("/complaints")
def list_all_complaints(status: Optional[str] = Query(default=None), db: Session = Depends(get_db)):
    """Complaints from ALL users (newest first). Optional ?status= filter."""
    if status is not None and status not in STATUSES:
        raise HTTPException(status_code=400, detail="Status must be one of: " + ", ".join(STATUSES))
    query = db.query(Complaint)
    if status:
        query = query.filter(Complaint.status == status)
    return [complaint_to_dict(c) for c in query.order_by(Complaint.created_at.desc()).all()]


@router.get("/complaints/{complaint_id}")
def get_complaint(complaint_id: str, db: Session = Depends(get_db)):
    return complaint_to_dict(find_complaint(db, complaint_id))


@router.put("/complaints/{complaint_id}/status")
def update_complaint_status(complaint_id: str, payload: StatusUpdate, db: Session = Depends(get_db)):
    complaint = find_complaint(db, complaint_id)
    complaint.status = payload.status
    complaint.updated_at = func.now()
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Could not save the new status. Please try again.")
    db.refresh(complaint)
    return complaint_to_dict(complaint)


@router.get("/schemes")
def list_schemes(db: Session = Depends(get_db)):
    sep, _ = docs_format(db)
    return [scheme_to_dict(s, sep) for s in db.query(Scheme).order_by(Scheme.id).all()]


def _save_error(error: Exception) -> HTTPException:
    if isinstance(error, DataError):
        return HTTPException(status_code=400, detail="One of the values is too long for the database column.")
    if isinstance(error, IntegrityError):
        return HTTPException(status_code=409, detail="The database rejected this change (duplicate or constraint problem).")
    return HTTPException(status_code=500, detail="Could not save the scheme. Please try again.")


@router.post("/schemes", status_code=201)
def create_scheme(payload: SchemeIn, db: Session = Depends(get_db)):
    if name_taken(db, payload.name):
        raise HTTPException(status_code=409, detail="A scheme with this name already exists.")
    sep, structured = docs_format(db)
    lines = docs_to_lines(payload.required_documents, "\n")
    if not lines:
        raise HTTPException(status_code=400, detail="Add at least one required document (one per line).")
    scheme = Scheme(
        name=payload.name,
        description=payload.description,
        category=payload.category,
        eligibility=payload.eligibility,
        benefits=payload.benefits,
        required_documents=lines_to_db(lines, sep, structured),
        application_information=payload.application_information,
    )
    db.add(scheme)
    try:
        db.commit()
    except SQLAlchemyError as error:
        db.rollback()
        raise _save_error(error)
    db.refresh(scheme)
    return scheme_to_dict(scheme, sep)


@router.put("/schemes/{scheme_id}")
def update_scheme(scheme_id: int, payload: SchemeIn, db: Session = Depends(get_db)):
    scheme = db.get(Scheme, scheme_id)
    if scheme is None:
        raise HTTPException(status_code=404, detail="Scheme not found")
    if name_taken(db, payload.name, exclude_id=scheme_id):
        raise HTTPException(status_code=409, detail="Another scheme already uses this name.")
    sep, structured = docs_format(db)
    lines = docs_to_lines(payload.required_documents, "\n")
    if not lines:
        raise HTTPException(status_code=400, detail="Add at least one required document (one per line).")
    scheme.name = payload.name
    scheme.description = payload.description
    scheme.category = payload.category
    scheme.eligibility = payload.eligibility
    scheme.benefits = payload.benefits
    scheme.required_documents = lines_to_db(lines, sep, structured)
    scheme.application_information = payload.application_information
    try:
        db.commit()
    except SQLAlchemyError as error:
        db.rollback()
        raise _save_error(error)
    db.refresh(scheme)
    return scheme_to_dict(scheme, sep)


@router.delete("/schemes/{scheme_id}")
def delete_scheme(scheme_id: int, db: Session = Depends(get_db)):
    scheme = db.get(Scheme, scheme_id)
    if scheme is None:
        raise HTTPException(status_code=404, detail="Scheme not found")
    try:
        db.delete(scheme)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This scheme cannot be deleted because other records in the database depend on it.",
        )
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Could not delete the scheme. Please try again.")
    return {"message": "Scheme deleted successfully."}
